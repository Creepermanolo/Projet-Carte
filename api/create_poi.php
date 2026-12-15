<?php

session_start();

header("Content-Type: application/json; charset=utf-8");

// Les erreurs PHP ne doivent jamais polluer la réponse JSON
ini_set("display_errors", "0");
ini_set("html_errors", "0");

require_once "mysql_carte.php";

const CUSTOM_POI_TYPE_ID = 6; // Type "Perso" (voir creation_poi.sql)
const MAP_WIDTH  = 5830;
const MAP_HEIGHT = 2868;

function fail(int $code, string $message): void {
    http_response_code($code);
    echo json_encode(["success" => false, "message" => $message], JSON_UNESCAPED_UNICODE);
    exit;
}

// Utilisateur connecté obligatoire
if (empty($_SESSION["user_id"])) {
    fail(401, "Vous devez être connecté pour ajouter un point.");
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    fail(405, "Méthode non autorisée.");
}

$user_id = (int) $_SESSION["user_id"];
$map_id  = isset($_GET["map_id"]) ? intval($_GET["map_id"]) : 1;

$data = json_decode(file_get_contents("php://input"), true);
if (!is_array($data)) {
    fail(400, "Requête invalide.");
}

// Validation
$name        = trim((string) ($data["name"] ?? ""));
$description = trim((string) ($data["description"] ?? ""));
$x           = filter_var($data["position_x"] ?? null, FILTER_VALIDATE_INT);
$y           = filter_var($data["position_y"] ?? null, FILTER_VALIDATE_INT);

if ($name === "" || mb_strlen($name) > 50) {
    fail(400, "Le nom est obligatoire (50 caractères maximum).");
}
if (mb_strlen($description) > 1000) {
    fail(400, "La description est trop longue (1000 caractères maximum).");
}
if ($x === false || $y === false || $x < 0 || $x > MAP_WIDTH || $y < 0 || $y > MAP_HEIGHT) {
    fail(400, "Position invalide.");
}

try {
    $db->beginTransaction();

    $stmt = $db->prepare("
    INSERT INTO Points_of_Interest
        (map_id, zone_id, poi_type_id, name, description,
         position_X, position_Y, created_at, update_at, created_by)
    VALUES
        (:map_id, 1, :type_id, :name, :description,
         :x, :y, NOW(), NOW(), :user_id)
");
    $stmt->execute([
        "map_id"      => $map_id,
        "type_id"     => 1,
        "name"        => $name,
        "description" => $description !== "" ? $description : null,
        "x"           => $x,
        "y"           => $y,
        "user_id"     => $user_id
    ]);

    $poi_id = (int) $db->lastInsertId();

    // Le point est découvert d'office pour son créateur
    // (sinon il serait masqué : zone non découverte + POI non découvert)
    $stmt = $db->prepare("
        INSERT INTO User_POI_Progress (user_id, poi_id, status, discovered_at)
        VALUES (:user_id, :poi_id, 'discovered', NOW())
    ");
    $stmt->execute([
        "user_id" => $user_id,
        "poi_id"  => $poi_id
    ]);

    $db->commit();

    echo json_encode(["success" => true, "poi_id" => $poi_id]);

} catch (Throwable $e) {

    if ($db->inTransaction()) { $db->rollBack(); }
    error_log("create_poi.php : " . $e->getMessage());
    // Message détaillé le temps du débogage (à retirer ensuite)
    fail(500, "Erreur lors de la création du point : " . $e->getMessage());
}
