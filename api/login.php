<?php 
session_start();

require_once "mysql_carte.php";


if (isset($_POST['user_mail']) && isset($_POST['password'])){
    $user_mail = $_POST['user_mail'];
    $password = $_POST['password'];

    $sql = "Select * From Users where user_mail = :user_mail";

    $stmt = $db->prepare($sql);

    $stmt->execute(["user_mail" => $user_mail]);

    $user = $stmt->fetch(PDO::FETCH_ASSOC);


    if($user && password_verify($password, $user["password"])){
        session_regenerate_id(true);
        $_SESSION["user_id"] = $user["user_id"];

        header("Location: ../index.html");
        exit;
    }
    else{
        echo "Adresse mail ou mot de passe incorrect.";
    }
}else{
    echo "Veuillez remplir les champs Identifiant et Mot de passe.";
}
?>