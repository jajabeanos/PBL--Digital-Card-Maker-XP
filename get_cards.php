<?php
session_start();
require_once('database.php');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['loggedIn' => false]);
    exit;
}

try {
    $stmt = $pdo->prepare("SELECT * FROM cards WHERE user_id = ? ORDER BY created_at DESC");
    $stmt->execute([$_SESSION['user_id']]);
    $cards = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo json_encode([
        'loggedIn' => true,
        'cards' => $cards
    ]);
} catch (PDOException $e) {
    echo json_encode([
        'loggedIn' => true,
        'error' => $e->getMessage()
    ]);
}
?>