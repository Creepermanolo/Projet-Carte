<?php

$HOST = $_ENV['DB_HOST'] ?? 'localhost';
const PORT = 3306;
const NAME = 'My_map';
const USER = 'root';
const PASSWORD = '';

try {
    $db = new PDO(
        sprintf(
            'mysql:host=%s;dbname=%s;port=%s;charset=utf8mb4',
            $HOST,
            NAME,
            PORT
        ),
        USER,
        PASSWORD,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
        ]
    );

} catch (PDOException $exception) {
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');

    echo json_encode([
        "error" => "Erreur de connexion à la base de données"
    ]);

    exit;
}