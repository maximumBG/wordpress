<?php
include_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $input = file_get_contents("php://input");
    $data = json_decode($input);
    
    if (!empty($data->username) && !empty($data->password)) {
        $database = new Database();
        $db = $database->getConnection();
        
        $query = "SELECT * FROM users WHERE username = :username AND is_active = 1";
        $stmt = $db->prepare($query);
        $stmt->bindParam(":username", $data->username);
        
        if ($stmt->execute()) {
            if ($stmt->rowCount() == 1) {
                $user = $stmt->fetch(PDO::FETCH_ASSOC);
                
                // Проста проверка на паролата (за тестване)
                if ($data->password === $user['password']) {
                    $user_data = [
                        'id_user' => $user['id_user'],
                        'username' => $user['username'],
                        'email' => $user['email'],
                        'role' => $user['role']
                    ];
                    
                    echo json_encode([
                        'success' => true,
                        'message' => 'Login successful',
                        'user' => $user_data
                    ]);
                    exit;
                }
            }
        }
    }
    
    echo json_encode([
        'success' => false,
        'error' => 'Invalid username or password'
    ]);
    exit;
}

echo json_encode([
    'success' => false,
    'error' => 'Method not allowed'
]);
?>