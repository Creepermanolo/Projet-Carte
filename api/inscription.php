<?php 
session_start();

require_once "mysql_carte.php";


if (isset($_POST['user_mail']) && isset($_POST['password']) && isset($_POST['name'])){
    $user_mail = $_POST['user_mail'];
    $password = password_hash($_POST['password'], PASSWORD_DEFAULT);
    $name = $_POST['name'];

    $sql_verifier = "SELECT user_id FROM Users WHERE user_mail = :user_mail";

    $stmt_check = $db->prepare($sql_verifier);

    $stmt_check->execute([
        "user_mail" => $user_mail
    ]);

    $user = $stmt_check->fetch(PDO::FETCH_ASSOC);

    if($user){
        echo "Cette adresse mail est déjà utilisée.";
    }
    else{


    $sql = "INSERT INTO Users  (user_mail, password, name, Max_zone)
    VALUES (:user_mail, :password, :name, 1)";

    $stmt = $db->prepare($sql);

    $stmt->execute(["user_mail" => $user_mail, "password" => $password, "name" => $name]);

    $user_id = $db->lastInsertId();

    $stmt_zone = $db->prepare("
        INSERT INTO User_Zone_Progress (user_id, zone_id, status)
        VALUES (:user_id, 1, 'discovered')
    ");

    $stmt_zone->execute(["user_id" => $user_id]);

    header("Location: ../login.php");
     exit;
    }

}else{
    echo "Veuillez remplir les champs Identifiant et Mot de passe.";
}
?>