<?php
include_once 'config.php';

class Medication {
    private $conn;
    private $table_name = "medications";

    public function __construct($db) {
        $this->conn = $db;
    }

    function read() {
        $query = "SELECT * FROM " . $this->table_name . " ORDER BY name ASC";
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        return $stmt;
    }
}

$database = new Database();
$db = $database->getConnection();
$medication = new Medication($db);

$method = $_SERVER['REQUEST_METHOD'];

if($method == 'GET') {
    $stmt = $medication->read();
    $num = $stmt->rowCount();
    
    if($num > 0) {
        $medications_arr = array();
        $medications_arr["records"] = array();
        
        while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            extract($row);
            $medication_item = array(
                "id_medication" => $id_medication,
                "name" => $name,
                "manufacturer" => $manufacturer,
                "dosage" => $dosage,
                "description" => $description
            );
            array_push($medications_arr["records"], $medication_item);
        }
        echo json_encode($medications_arr);
    } else {
        echo json_encode(array("message" => "No medications found."));
    }
}
?>