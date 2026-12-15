<?php
/**
 * Enquiry form handler — Al Quwah Al Alyah Steel & Welding W.Shop LLC
 *
 * Receives the website enquiry forms (multipart POST), validates them,
 * and emails the enquiry (with an optional drawing attachment) to the sales inbox.
 * Returns JSON: { "ok": true|false, "message": "..." }
 *
 * Requirements: PHP 7.4+ with mail() enabled (Hostinger / cPanel shared hosting).
 * For better deliverability, create the FROM_EMAIL mailbox on your own domain.
 */

// ------------------------------------------------------------------
// Configuration
// ------------------------------------------------------------------
const RECIPIENT     = 'aqaasharjah@gmail.com';
const FROM_EMAIL    = 'no-reply@aqaaeng.com';     // must be an address on the website's domain
const FROM_NAME     = 'Al Quwah Al Alyah Website';
const MAX_FILE_MB   = 10;
const MIN_SECONDS   = 3;                          // reject forms submitted faster than this (bots)
const ALLOWED_EXT   = ['pdf', 'dwg', 'dxf', 'step', 'stp', 'jpg', 'jpeg', 'png', 'zip'];

// ------------------------------------------------------------------
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

function respond(bool $ok, string $message, int $status = 200): void
{
    http_response_code($status);
    echo json_encode(['ok' => $ok, 'message' => $message], JSON_UNESCAPED_UNICODE);
    exit;
}

function field(string $key, int $max = 500): string
{
    $value = isset($_POST[$key]) ? (string) $_POST[$key] : '';
    $value = trim(str_replace("\0", '', $value));
    if (function_exists('mb_substr')) {
        return mb_substr($value, 0, $max, 'UTF-8');
    }
    return substr($value, 0, $max);
}

/** Strip characters that could inject extra mail headers. */
function header_safe(string $value): string
{
    return trim(preg_replace('/[\r\n\t]+/', ' ', $value));
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(false, 'Method not allowed.', 405);
}

// Request body larger than post_max_size arrives empty
if (empty($_POST) && (int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 0) {
    respond(false, 'The uploaded file is too large. Maximum size is ' . MAX_FILE_MB . ' MB.', 413);
}

// --- Spam protection ------------------------------------------------
if (field('website') !== '') {
    // Honeypot filled: pretend success so bots learn nothing
    respond(true, 'Thank you! Your enquiry has been sent.');
}
$started = (int) field('_started', 20);
if ($started > 0 && (microtime(true) * 1000 - $started) < MIN_SECONDS * 1000) {
    respond(false, 'Please take a moment to complete the form and try again.', 429);
}

// --- Fields -----------------------------------------------------------
$formName = header_safe(field('_form', 80)) ?: 'Website Enquiry';
$name     = header_safe(field('name', 120));
$company  = header_safe(field('company', 160));
$email    = header_safe(field('email', 160));
$phone    = header_safe(field('phone', 40));
$product  = header_safe(field('product', 160));
$grade    = header_safe(field('grade', 200));
$quantity = header_safe(field('quantity', 120));
$message  = field('message', 5000);

$errors = [];
if (mb_strlen($name) < 2)                          $errors[] = 'full name';
if (!filter_var($email, FILTER_VALIDATE_EMAIL))    $errors[] = 'a valid email address';
if (mb_strlen($message) < 10)                      $errors[] = 'a message';
if ($phone !== '' && !preg_match('/^[0-9+()\s\-]{7,20}$/', $phone)) $errors[] = 'a valid contact number';

if ($errors) {
    respond(false, 'Please provide ' . implode(', ', $errors) . '.', 422);
}

// --- Attachment -------------------------------------------------------
$attachment = null;
if (!empty($_FILES['attachment']) && ($_FILES['attachment']['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
    $file = $_FILES['attachment'];
    if ($file['error'] === UPLOAD_ERR_INI_SIZE || $file['error'] === UPLOAD_ERR_FORM_SIZE) {
        respond(false, 'The uploaded file is too large. Maximum size is ' . MAX_FILE_MB . ' MB.', 413);
    }
    if ($file['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($file['tmp_name'])) {
        respond(false, 'The file could not be uploaded. Please try again or email it to us directly.', 400);
    }
    if ($file['size'] > MAX_FILE_MB * 1024 * 1024) {
        respond(false, 'The uploaded file is too large. Maximum size is ' . MAX_FILE_MB . ' MB.', 413);
    }
    $original = basename((string) $file['name']);
    $ext = strtolower(pathinfo($original, PATHINFO_EXTENSION));
    if (!in_array($ext, ALLOWED_EXT, true)) {
        respond(false, 'Unsupported file type. Allowed: ' . strtoupper(implode(', ', ALLOWED_EXT)) . '.', 415);
    }
    $safeName = preg_replace('/[^A-Za-z0-9._-]+/', '_', $original) ?: ('attachment.' . $ext);
    $attachment = [
        'name' => $safeName,
        'data' => file_get_contents($file['tmp_name']),
    ];
}

// --- Compose email ----------------------------------------------------
$rows = [
    'Form'                         => $formName,
    'Full Name'                    => $name,
    'Company Name'                 => $company,
    'Email Address'                => $email,
    'Contact Number'               => $phone,
    'Product / Service Required'   => $product,
    'Material / Grade Specification' => $grade,
    'Required Quantity'            => $quantity,
];

$text = "New enquiry from the website\n\n";
$html = '<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#111">'
      . '<h2 style="margin:0 0 16px;color:#111">New enquiry from the website</h2>'
      . '<table cellpadding="8" cellspacing="0" style="border-collapse:collapse;min-width:420px">';
foreach ($rows as $label => $value) {
    if ($value === '') continue;
    $text .= str_pad($label . ':', 34) . $value . "\n";
    $html .= '<tr><td style="background:#f1f2f4;font-weight:bold;border:1px solid #e2e4e8">'
           . htmlspecialchars($label) . '</td><td style="border:1px solid #e2e4e8">'
           . htmlspecialchars($value) . '</td></tr>';
}
$text .= "\nMessage / Project Details:\n" . $message . "\n";
$html .= '</table><h3 style="margin:20px 0 8px">Message / Project Details</h3><p style="white-space:pre-wrap">'
       . nl2br(htmlspecialchars($message)) . '</p>';
if ($attachment) {
    $text .= "\nAttachment: " . $attachment['name'] . "\n";
    $html .= '<p><strong>Attachment:</strong> ' . htmlspecialchars($attachment['name']) . '</p>';
}
$html .= '<hr style="border:0;border-top:1px solid #e2e4e8;margin:24px 0"><p style="color:#6b6f76;font-size:12px">'
       . 'Sent from the website enquiry form on ' . date('d M Y, H:i') . ' (server time).</p></div>';

$subjectText = $formName . ' — ' . $name . ($company ? ' (' . $company . ')' : '');
$subject = '=?UTF-8?B?' . base64_encode($subjectText) . '?=';

$boundaryMixed = 'mixed_' . bin2hex(random_bytes(12));
$boundaryAlt   = 'alt_' . bin2hex(random_bytes(12));
$eol = "\r\n";

$headers  = 'From: =?UTF-8?B?' . base64_encode(FROM_NAME) . '?= <' . FROM_EMAIL . '>' . $eol;
$headers .= 'Reply-To: =?UTF-8?B?' . base64_encode($name) . '?= <' . $email . '>' . $eol;
$headers .= 'MIME-Version: 1.0' . $eol;
$headers .= 'X-Mailer: PHP/' . PHP_VERSION . $eol;
$headers .= 'Content-Type: multipart/mixed; boundary="' . $boundaryMixed . '"';

$body  = '--' . $boundaryMixed . $eol;
$body .= 'Content-Type: multipart/alternative; boundary="' . $boundaryAlt . '"' . $eol . $eol;
$body .= '--' . $boundaryAlt . $eol;
$body .= 'Content-Type: text/plain; charset=UTF-8' . $eol;
$body .= 'Content-Transfer-Encoding: base64' . $eol . $eol;
$body .= chunk_split(base64_encode($text)) . $eol;
$body .= '--' . $boundaryAlt . $eol;
$body .= 'Content-Type: text/html; charset=UTF-8' . $eol;
$body .= 'Content-Transfer-Encoding: base64' . $eol . $eol;
$body .= chunk_split(base64_encode($html)) . $eol;
$body .= '--' . $boundaryAlt . '--' . $eol;

if ($attachment) {
    $body .= '--' . $boundaryMixed . $eol;
    $body .= 'Content-Type: application/octet-stream; name="' . $attachment['name'] . '"' . $eol;
    $body .= 'Content-Transfer-Encoding: base64' . $eol;
    $body .= 'Content-Disposition: attachment; filename="' . $attachment['name'] . '"' . $eol . $eol;
    $body .= chunk_split(base64_encode($attachment['data'])) . $eol;
}
$body .= '--' . $boundaryMixed . '--';

$sent = @mail(RECIPIENT, $subject, $body, $headers, '-f' . FROM_EMAIL);

if (!$sent) {
    respond(false, 'Our mail server could not send your enquiry.', 500);
}

respond(true, 'Thank you! Your enquiry has been sent. Our team will review your requirements and get in touch shortly.');
