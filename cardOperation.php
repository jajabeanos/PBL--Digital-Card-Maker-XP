<?php
function saveCard($userId, $cardData) {
    global $pdo;
    
    $stmt = $pdo->prepare("
        INSERT INTO cards (user_id, title, background_type, photo_path, name, age, description, decorations)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ");
    
    return $stmt->execute([
        $userId,
        $cardData['title'],
        $cardData['background'],
        $cardData['photo'],
        $cardData['name'],
        $cardData['age'],
        $cardData['description'],
        json_encode($cardData['decorations'])
    ]);
}

function getUserCards($userId) {
    global $pdo;
    
    $stmt = $pdo->prepare("SELECT * FROM cards WHERE user_id = ? ORDER BY created_at DESC");
    $stmt->execute([$userId]);
    return $stmt->fetchAll();
}

// login_handler.php
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (isset($_POST['action'])) {
        if ($_POST['action'] === 'register') {
            $success = register(
                $_POST['username'],
                $_POST['password']
            );
            echo json_encode(['success' => $success]);
        } elseif ($_POST['action'] === 'login') {
            $success = login(
                $_POST['username'],
                $_POST['password']
            );
            echo json_encode(['success' => $success]);
        }
    }
}
?>