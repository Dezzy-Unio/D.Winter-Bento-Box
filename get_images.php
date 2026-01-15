<?php
// Headers
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

// Chemin du dossier Gallery
$galleryDir = __DIR__ . '/css/Gallery/';

// Extensions valides
$validExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp', 'ico'];

// Liste des images
$images = [];

// Vérifier que le dossier existe
if (is_dir($galleryDir)) {
    $files = scandir($galleryDir);
    
    foreach ($files as $file) {
        // Ignorer . et ..
        if ($file === '.' || $file === '..') continue;
        
        // Vérifier l'extension
        $ext = strtolower(pathinfo($file, PATHINFO_EXTENSION));
        
        if (in_array($ext, $validExtensions)) {
            $images[] = $file;
        }
    }
    
    // Tri alphabétique
    sort($images);
}

// Retourner le JSON
echo json_encode([
    'images' => $images,
    'count' => count($images)
]);
?>