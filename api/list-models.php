<?php
/**
 * GeoBIM Viewer - Model List API
 * 
 * Returns a JSON array of all IFC files in the models directory
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

// Configuration
$modelsDir = __DIR__ . '/../models/';

// Ensure directory exists
if (!is_dir($modelsDir)) {
    http_response_code(404);
    echo json_encode(['error' => 'Models directory not found']);
    exit;
}

// Scan for IFC files
$models = [];

$files = scandir($modelsDir);
foreach ($files as $file) {
    // Skip hidden files and directories
    if ($file[0] === '.') continue;
    
    $filePath = $modelsDir . $file;
    
    // Only include files (not directories)
    if (!is_file($filePath)) continue;
    
    // Check for IFC extension (case insensitive)
    $extension = strtolower(pathinfo($file, PATHINFO_EXTENSION));
    if ($extension !== 'ifc') continue;
    
    // Get file info
    $models[] = [
        'file' => $file,
        'name' => pathinfo($file, PATHINFO_FILENAME),
        'size' => filesize($filePath),
        'modified' => filemtime($filePath)
    ];
}

// Sort by name
usort($models, function($a, $b) {
    return strcasecmp($a['name'], $b['name']);
});

// Return JSON
echo json_encode($models, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
