<?php
session_start();
require_once('database.php'); // Use the existing database connection

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (isset($_POST['username']) && isset($_POST['password'])) {
        $username = $_POST['username'];
        $password = $_POST['password'];
        
        try {
            // Check if user exists
            $stmt = $pdo->prepare("SELECT * FROM users WHERE username = ?");
            $stmt->execute([$username]);
            $user = $stmt->fetch();

            if ($user) {
                // User exists, verify password
                if (password_verify($password, $user['password'])) {
                    $_SESSION['user_id'] = $user['id'];
                    $_SESSION['username'] = $user['username'];
                    
                    // Return JSON response for AJAX requests
                    if (isset($_SERVER['HTTP_X_REQUESTED_WITH']) && $_SERVER['HTTP_X_REQUESTED_WITH'] === 'XMLHttpRequest') {
                        echo json_encode(['success' => true, 'message' => 'Login successful']);
                        exit;
                    }
                    
                    // Redirect for form submissions
                    header("Location: index.html");
                    exit;
                } else {
                    $error = "Invalid password";
                }
            } else {
                // User doesn't exist, register new user
                $hashedPassword = password_hash($password, PASSWORD_DEFAULT);
                
                $stmt = $pdo->prepare("INSERT INTO users (username, password) VALUES (?, ?)");
                $result = $stmt->execute([$username, $hashedPassword]);
                
                if ($result) {
                    // Get the newly created user
                    $stmt = $pdo->prepare("SELECT * FROM users WHERE username = ?");
                    $stmt->execute([$username]);
                    $newUser = $stmt->fetch();
                    
                    $_SESSION['user_id'] = $newUser['id'];
                    $_SESSION['username'] = $newUser['username'];
                    
                    // Return JSON response for AJAX requests
                    if (isset($_SERVER['HTTP_X_REQUESTED_WITH']) && $_SERVER['HTTP_X_REQUESTED_WITH'] === 'XMLHttpRequest') {
                        echo json_encode(['success' => true, 'message' => 'Registration successful']);
                        exit;
                    }
                    
                    // Redirect for form submissions
                    header("Location: index.html");
                    exit;
                } else {
                    $error = "Registration failed";
                }
            }
        } catch (PDOException $e) {
            $error = "Database error: " . $e->getMessage();
        }
        
        // If we get here, there was an error
        if (isset($_SERVER['HTTP_X_REQUESTED_WITH']) && $_SERVER['HTTP_X_REQUESTED_WITH'] === 'XMLHttpRequest') {
            echo json_encode(['success' => false, 'message' => $error]);
            exit;
        }
        
        echo $error;
    } else {
        echo "Please provide both username and password.";
    }
}
?>