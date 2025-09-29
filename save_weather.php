<?php
// Koneksi ke MySQL
$conn = new mysqli("localhost", "root", "", "weather_db");

// Cek koneksi
if ($conn->connect_error) {
    die("Koneksi gagal: " . $conn->connect_error);
}

// Ambil data dari POST
$data = json_decode(file_get_contents("php://input"), true);

$city = $conn->real_escape_string($data["city"]);
$country = $conn->real_escape_string($data["country"]);
$temp = floatval($data["temperature"]);
$condition = $conn->real_escape_string($data["condition"]);
$icon = $conn->real_escape_string($data["icon"]);
$updated = $conn->real_escape_string($data["last_updated"]);

// Simpan ke database
$sql = "INSERT INTO weather_history (city, country, temperature, condition_text, icon_url, last_updated)
        VALUES ('$city', '$country', $temp, '$condition', '$icon', '$updated')";

if ($conn->query($sql) === TRUE) {
    echo json_encode(["status" => "success"]);
} else {
    echo json_encode(["status" => "error", "message" => $conn->error]);
}

$conn->close();
?>
