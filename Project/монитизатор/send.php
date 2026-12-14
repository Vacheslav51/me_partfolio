<?php
/**
 * Обработчик заявок с сайта «Монетизатор · Новосибирск».
 * Пересылает заявку в Telegram (личные сообщения или чат организатора).
 *
 * Настройка:
 * 1. Создайте бота через @BotFather и получите токен.
 * 2. Напишите боту любое сообщение, затем откройте
 *    https://api.telegram.org/bot<ТОКЕН>/getUpdates и найдите "chat":{"id": ...}
 * 3. Впишите токен и chat_id ниже.
 * Работает на любом хостинге с PHP 7.4+ (Timeweb, Beget, REG.RU и т.д.).
 */

const TG_TOKEN   = 'ВСТАВЬТЕ_ТОКЕН_БОТА';
const TG_CHAT_ID = 'ВСТАВЬТЕ_CHAT_ID';

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
if (!is_array($input)) { $input = $_POST; }

$name  = trim(strip_tags($input['name']  ?? ''));
$phone = trim(strip_tags($input['phone'] ?? ''));
$page  = trim(strip_tags($input['page']  ?? ''));

if (mb_strlen($name) < 2 || strlen(preg_replace('/\D/', '', $phone)) !== 11) {
    http_response_code(422);
    echo json_encode(['ok' => false, 'error' => 'Invalid data']);
    exit;
}

$text = "🟢 Новая заявка на игру «Монетизатор»\n\n"
      . "Имя: {$name}\n"
      . "Телефон: {$phone}\n"
      . "Дата: " . date('d.m.Y H:i') . "\n"
      . ($page ? "Страница: {$page}" : '');

$ch = curl_init('https://api.telegram.org/bot' . TG_TOKEN . '/sendMessage');
curl_setopt_array($ch, [
    CURLOPT_POST           => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT        => 10,
    CURLOPT_POSTFIELDS     => ['chat_id' => TG_CHAT_ID, 'text' => $text],
]);
$response = curl_exec($ch);
$status   = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($status === 200) {
    echo json_encode(['ok' => true]);
} else {
    http_response_code(502);
    echo json_encode(['ok' => false, 'error' => 'Telegram error']);
}
