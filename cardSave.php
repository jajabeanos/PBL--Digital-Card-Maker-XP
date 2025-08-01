<?php
session_start();
require_once('database.php');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!isset($_SESSION['user_id'])) {
        echo json_encode(['success' => false, 'message' => 'Not logged in']);
        exit;
    }

    $cardData = json_decode($_POST['cardData'], true);
    $photo_path = null;
    
    if (isset($_FILES['photo']) && $_FILES['photo']['error'] === UPLOAD_ERR_OK) {
        $target_dir = "uploads/";
        if (!file_exists($target_dir)) {
            mkdir($target_dir, 0777, true);
        }
        
        $target_file = $target_dir . uniqid() . '_' . basename($_FILES["photo"]["name"]);
        if (move_uploaded_file($_FILES["photo"]["tmp_name"], $target_file)) {
            $photo_path = $target_file;
        }
    }
    
    try {
        $stmt = $pdo->prepare("
            INSERT INTO cards (
                user_id, 
                title, 
                background_type, 
                photo_path, 
                name, 
                age, 
                description
            ) VALUES (?, ?, ?, ?, ?, ?, ?)
        ");
        
        $success = $stmt->execute([
            $_SESSION['user_id'],
            $cardData['title'],
            $cardData['background_type'],
            $photo_path,
            $cardData['name'],
            $cardData['age'],
            $cardData['description']
        ]);
        
        echo json_encode(['success' => $success]);
    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => $e->getMessage()]);
    }
}