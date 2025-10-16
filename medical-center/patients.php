<?php
include_once 'config.php';

class Patient {
    private $conn;
    private $table_name = "patients";

    public $id_patient;
    public $first_name;
    public $last_name;
    public $phone;
    public $address;
    public $egn;
    public $email;

    public function __construct($db) {
        $this->conn = $db;
    }

    function read() {
        $query = "SELECT * FROM " . $this->table_name . " ORDER BY created_at DESC";
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        return $stmt;
    }

    function create() {
        $query = "INSERT INTO " . $this->table_name . " 
                 SET first_name=:first_name, last_name=:last_name, phone=:phone, 
                     address=:address, egn=:egn, email=:email";
        
        $stmt = $this->conn->prepare($query);
        
        $this->first_name = htmlspecialchars(strip_tags($this->first_name));
        $this->last_name = htmlspecialchars(strip_tags($this->last_name));
        $this->phone = htmlspecialchars(strip_tags($this->phone));
        $this->address = htmlspecialchars(strip_tags($this->address));
        $this->egn = htmlspecialchars(strip_tags($this->egn));
        $this->email = htmlspecialchars(strip_tags($this->email));
        
        $stmt->bindParam(":first_name", $this->first_name);
        $stmt->bindParam(":last_name", $this->last_name);
        $stmt->bindParam(":phone", $this->phone);
        $stmt->bindParam(":address", $this->address);
        $stmt->bindParam(":egn", $this->egn);
        $stmt->bindParam(":email", $this->email);
        
        if($stmt->execute()) {
            return true;
        }
        return false;
    }
}

$database = new Database();
$db = $database->getConnection();
$patient = new Patient($db);

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'GET':
        $stmt = $patient->read();
        $num = $stmt->rowCount();
        
        if($num > 0) {
            $patients_arr = array();
            $patients_arr["records"] = array();
            
            while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                extract($row);
                $patient_item = array(
                    "id_patient" => $id_patient,
                    "first_name" => $first_name,
                    "last_name" => $last_name,
                    "phone" => $phone,
                    "address" => $address,
                    "egn" => $egn,
                    "email" => $email,
                    "created_at" => $created_at
                );
                array_push($patients_arr["records"], $patient_item);
            }
            echo json_encode($patients_arr);
        } else {
            echo json_encode(array("message" => "No patients found."));
        }
        break;
        
    case 'POST':
        $data = json_decode(file_get_contents("php://input"));
        
        if(!empty($data->first_name) && !empty($data->last_name) && !empty($data->egn)) {
            $patient->first_name = $data->first_name;
            $patient->last_name = $data->last_name;
            $patient->phone = $data->phone;
            $patient->address = $data->address;
            $patient->egn = $data->egn;
            $patient->email = $data->email;
            
            if($patient->create()) {
                echo json_encode(array("message" => "Patient was created."));
            } else {
                echo json_encode(array("message" => "Unable to create patient."));
            }
        } else {
            echo json_encode(array("message" => "Unable to create patient. Data is incomplete."));
        }
        break;
}
?>