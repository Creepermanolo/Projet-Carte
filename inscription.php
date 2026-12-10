<?php
session_start();
?>

<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <link rel="stylesheet" href="stylecarte.css">
    <link rel="icon" href="cuphead.png">
    <title>Inscription</title>
</head>

<body class="login-page">
     <svg width="0" height="0" aria-hidden="true" style="position: absolute; pointer-events: none">
        <defs>
        <filter id="rgb-split" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">
            <!-- Rouge : décalé à gauche -->
            <feColorMatrix in="SourceGraphic" type="matrix" values="
                    1 0 0 0 0
                    0 0 0 0 0
                    0 0 0 0 0
                    0 0 0 1 0" result="red" />

            <feOffset in="red" dx="0" dy="1.5" result="red" />

            <!-- Vert : position initiale -->

            <!-- Bleu : décalé à droite -->
            <feColorMatrix in="SourceGraphic" type="matrix" values="
                    0 0 0 0 0
                    0 1 0 0 0
                    0 0 0 0 0
                    0 0 0 1 0" result="green" />
            <feOffset in="blue" dx="-1" dy="-0.5" result="green-shift" />

            <feColorMatrix in="SourceGraphic" type="matrix" values="
                    0 0 0 0 0
                    0 0 0 0 0
                    0 0 1 0 0
                    0 0 0 1 0" result="blue" />
            <feOffset in="blue" dx="1" dy="-0.5" result="blue-shift" />

            <!-- Recomposition -->
            <feBlend in="red" in2="green-shift" mode="screen" result="rg" />
            <feBlend in="rg" in2="blue-shift" mode="screen" result="rg" />
        </filter>
        </defs>
    </svg>
    
    <div id="page">
    <main class="login-container">
    
        <h1>Inscription</h1>

        <p>Bienvenue sur la carte de Cuphead !</p>

        <form action="api/inscription.php" method="POST">

            <div class="login-field">
                <label>Mail utilisateur</label>
                <input
                    type="text"
                    id="user_mail"
                    name="user_mail"
                    placeholder="Mail"
                    required
                >
            </div>

            <div class="login-field">
                <label>Mot de passe</label>
                <input
                    type="password"
                    id="password"
                    name="password"
                    placeholder="Mot de passe"
                    required
                >
            </div>

            <div class="login-field">
                <label>Nom d'utilisateur</label>
                <input
                    type="text"
                    id="name"
                    name="name"
                    placeholder="Nom d'utilisateur"
                    required
                >
            </div>

            <button type="submit">
                S'inscrire
            </button>

        </form>

    </main>
    </div>
    <div class="foot">
    @2026 - Manolo MARTINEZ CORRAL, Thibault CONDAMINE, Jean-Baptiste HUBERT
   </div>
   <img class="texture-overlay" src="tv-old.gif" alt="" aria-hidden="true" style=" position: fixed;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;

    z-index: 9999;
    pointer-events: none;
    mix-blend-mode: normal;
    opacity: 0.035;">
  <img class="texture-overlay" src="tv-old.gif" alt="" aria-hidden="true" style=" position: fixed;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;

    z-index: 9999;
    pointer-events: none;

    mix-blend-mode: screen;
    opacity: 0.035;">

</body>
</html>