/**
 * GeoBIM Viewer - Main Application
 * Based on xeokit-sdk
 */

import {
    Viewer,
    WebIFCLoaderPlugin,
    NavCubePlugin,
    TreeViewPlugin,
    SectionPlanesPlugin,
    DistanceMeasurementsPlugin,
    ContextMenu
} from "https://cdn.jsdelivr.net/npm/@xeokit/xeokit-sdk@2.6.1/dist/xeokit-sdk.es.min.js";

// ============================================
// Configuration
// ============================================

const CONFIG = {
    modelsPath: "./models/",           // Directory containing IFC files
    apiEndpoint: "./api/list-models.php", // API to list models
    backgroundColor: [0.05, 0.06, 0.07, 1.0]
};

// ============================================
// Application State
// ============================================

const state = {
    viewer: null,
    ifcLoader: null,
    currentModel: null,
    sectionPlanes: null,
    distanceMeasurements: null,
    treeView: null,
    selectedObjectId: null,
    xrayMode: false,
    firstPersonMode: false
};

// ============================================
// DOM Elements
// ============================================

const elements = {
    canvas: document.getElementById("viewerCanvas"),
    modelList: document.getElementById("modelList"),
    treeContainer: document.getElementById("treeContainer"),
    treePanel: document.getElementById("treePanel"),
    propsContainer: document.getElementById("propsContainer"),
    propsPanel: document.getElementById("propsPanel"),
    loadingOverlay: document.getElementById("loadingOverlay"),
    loadingText: document.getElementById("loadingText"),
    loadingBar: document.getElementById("loadingBar"),
    emptyState: document.getElementById("emptyState"),
    navCubeContainer: document.getElementById("navCubeContainer"),
    // Buttons
    refreshBtn: document.getElementById("refreshBtn"),
    fitBtn: document.getElementById("fitBtn"),
    firstPersonBtn: document.getElementById("firstPersonBtn"),
    orthoBtn: document.getElementById("orthoBtn"),
    perspBtn: document.getElementById("perspBtn"),
    sectionBtn: document.getElementById("sectionBtn"),
    measureBtn: document.getElementById("measureBtn"),
    xrayBtn: document.getElementById("xrayBtn"),
    hideSelectedBtn: document.getElementById("hideSelectedBtn"),
    showAllBtn: document.getElementById("showAllBtn"),
    expandAllBtn: document.getElementById("expandAllBtn")
};

// ============================================
// Initialize Viewer
// ============================================

function initViewer() {
    // Create xeokit Viewer
    state.viewer = new Viewer({
        canvasId: "viewerCanvas",
        transparent: false
    });

    // Configure scene
    const scene = state.viewer.scene;
    scene.canvas.backgroundColor = CONFIG.backgroundColor;
    
    // Configure camera
    const camera = scene.camera;
    camera.eye = [10, 10, 10];
    camera.look = [0, 0, 0];
    camera.up = [0, 1, 0];
    camera.perspective.fov = 60;
    
    // Enable camera controls
    const cameraControl = state.viewer.cameraControl;
    cameraControl.navMode = "orbit";
    cameraControl.followPointer = true;
    
    // Initialize plugins
    initPlugins();
    
    // Setup event handlers
    setupEventHandlers();
    
    // Load model list
    loadModelList();
}

// ============================================
// Initialize Plugins
// ============================================

function initPlugins() {
    // WebIFC Loader for loading IFC files directly
    state.ifcLoader = new WebIFCLoaderPlugin(state.viewer, {
        wasmPath: "https://cdn.jsdelivr.net/npm/@xeokit/xeokit-sdk@2.6.1/dist/"
    });

    // Navigation Cube
    new NavCubePlugin(state.viewer, {
        canvasId: "navCubeContainer",
        visible: true,
        size: 120,
        color: "#1a1e23",
        frontColor: "#4ecdc4",
        backColor: "#ff6b6b",
        leftColor: "#3d444d",
        rightColor: "#3d444d",
        topColor: "#3d444d",
        bottomColor: "#3d444d"
    });

    // Section Planes
    state.sectionPlanes = new SectionPlanesPlugin(state.viewer, {
        overviewCanvasId: null
    });

    // Distance Measurements
    state.distanceMeasurements = new DistanceMeasurementsPlugin(state.viewer, {
        defaultVisible: true,
        defaultOriginVisible: true,
        defaultTargetVisible: true,
        defaultAxisVisible: true,
        defaultLabelsVisible: true,
        defaultColor: "#58a6ff"
    });
}

// ============================================
// Setup Event Handlers
// ============================================

function setupEventHandlers() {
    // Refresh button
    elements.refreshBtn.addEventListener("click", loadModelList);
    
    // Fit to view
    elements.fitBtn.addEventListener("click", () => {
        if (state.currentModel) {
            state.viewer.cameraFlight.flyTo({
                aabb: state.viewer.scene.aabb,
                duration: 0.5
            });
        }
    });
    
    // First person mode
    elements.firstPersonBtn.addEventListener("click", () => {
        state.firstPersonMode = !state.firstPersonMode;
        state.viewer.cameraControl.navMode = state.firstPersonMode ? "firstPerson" : "orbit";
        elements.firstPersonBtn.classList.toggle("active", state.firstPersonMode);
    });
    
    // Orthographic projection
    elements.orthoBtn.addEventListener("click", () => {
        state.viewer.scene.camera.projection = "ortho";
        elements.orthoBtn.classList.add("active");
        elements.perspBtn.classList.remove("active");
    });
    
    // Perspective projection
    elements.perspBtn.addEventListener("click", () => {
        state.viewer.scene.camera.projection = "perspective";
        elements.perspBtn.classList.add("active");
        elements.orthoBtn.classList.remove("active");
    });
    
    // Section planes toggle
    let sectionActive = false;
    elements.sectionBtn.addEventListener("click", () => {
        sectionActive = !sectionActive;
        elements.sectionBtn.classList.toggle("active", sectionActive);
        
        if (sectionActive) {
            // Create a horizontal section plane at center
            const aabb = state.viewer.scene.aabb;
            const centerY = (aabb[1] + aabb[4]) / 2;
            state.sectionPlanes.createSectionPlane({
                id: "mainSection",
                pos: [0, centerY, 0],
                dir: [0, -1, 0]
            });
        } else {
            state.sectionPlanes.destroySectionPlane("mainSection");
        }
    });
    
    // Measurement mode toggle
    let measureActive = false;
    elements.measureBtn.addEventListener("click", () => {
        measureActive = !measureActive;
        elements.measureBtn.classList.toggle("active", measureActive);
        state.distanceMeasurements.control.active = measureActive;
    });
    
    // X-ray mode
    elements.xrayBtn.addEventListener("click", () => {
        state.xrayMode = !state.xrayMode;
        elements.xrayBtn.classList.toggle("active", state.xrayMode);
        
        const scene = state.viewer.scene;
        const objectIds = Object.keys(scene.objects);
        scene.setObjectsXRayed(objectIds, state.xrayMode);
    });
    
    // Hide selected
    elements.hideSelectedBtn.addEventListener("click", () => {
        if (state.selectedObjectId) {
            const entity = state.viewer.scene.objects[state.selectedObjectId];
            if (entity) {
                entity.visible = false;
            }
        }
    });
    
    // Show all
    elements.showAllBtn.addEventListener("click", () => {
        const scene = state.viewer.scene;
        const objectIds = Object.keys(scene.objects);
        scene.setObjectsVisible(objectIds, true);
        scene.setObjectsXRayed(objectIds, false);
        state.xrayMode = false;
        elements.xrayBtn.classList.remove("active");
    });
    
    // Canvas click - object picking
    state.viewer.scene.input.on("mouseclicked", (coords) => {
        const hit = state.viewer.scene.pick({
            canvasPos: coords
        });
        
        if (hit && hit.entity) {
            selectObject(hit.entity.id);
        } else {
            clearSelection();
        }
    });
    
    // Keyboard shortcuts
    document.addEventListener("keydown", (e) => {
        if (e.target.tagName === "INPUT") return;
        
        switch (e.key.toLowerCase()) {
            case "f":
                elements.fitBtn.click();
                break;
            case "w":
                elements.firstPersonBtn.click();
                break;
            case "o":
                elements.orthoBtn.click();
                break;
            case "p":
                elements.perspBtn.click();
                break;
            case "s":
                elements.sectionBtn.click();
                break;
            case "m":
                elements.measureBtn.click();
                break;
            case "x":
                elements.xrayBtn.click();
                break;
            case "h":
                elements.hideSelectedBtn.click();
                break;
            case "a":
                elements.showAllBtn.click();
                break;
            case "escape":
                clearSelection();
                break;
        }
    });
}

// ============================================
// Load Model List
// ============================================

async function loadModelList() {
    elements.modelList.innerHTML = '<li class="model-list-empty">Lade Modelle...</li>';
    
    try {
        const response = await fetch(CONFIG.apiEndpoint);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        
        const models = await response.json();
        
        if (models.length === 0) {
            elements.modelList.innerHTML = '<li class="model-list-empty">Keine IFC-Dateien gefunden</li>';
            return;
        }
        
        elements.modelList.innerHTML = models.map(model => `
            <li class="model-list-item" data-file="${model.file}">
                <div class="model-list-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
                        <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
                        <line x1="12" y1="22.08" x2="12" y2="12"/>
                    </svg>
                </div>
                <div class="model-list-info">
                    <div class="model-list-name">${model.name}</div>
                    <div class="model-list-size">${formatFileSize(model.size)}</div>
                </div>
            </li>
        `).join("");
        
        // Add click handlers
        elements.modelList.querySelectorAll(".model-list-item").forEach(item => {
            item.addEventListener("click", () => {
                const file = item.dataset.file;
                loadModel(file, item);
            });
        });
        
    } catch (error) {
        console.error("Failed to load model list:", error);
        elements.modelList.innerHTML = `
            <li class="model-list-empty">
                Fehler beim Laden<br>
                <small style="color: var(--accent-danger)">${error.message}</small>
            </li>
        `;
    }
}

// ============================================
// Load Model
// ============================================

async function loadModel(filename, listItem) {
    // Update UI
    elements.modelList.querySelectorAll(".model-list-item").forEach(item => {
        item.classList.remove("active");
    });
    listItem.classList.add("active", "loading");
    
    elements.emptyState.style.display = "none";
    elements.loadingOverlay.style.display = "flex";
    elements.loadingText.textContent = `Lade ${filename}...`;
    elements.loadingBar.style.width = "0%";
    
    // Destroy previous model
    if (state.currentModel) {
        state.currentModel.destroy();
        state.currentModel = null;
    }
    
    // Clear tree and properties
    elements.treeContainer.innerHTML = "";
    elements.propsContainer.innerHTML = '<p class="props-hint">Klicken Sie auf ein Element</p>';
    
    try {
        const modelPath = CONFIG.modelsPath + filename;
        
        state.currentModel = await state.ifcLoader.load({
            id: "model_" + Date.now(),
            src: modelPath,
            edges: true,
            loadMetadata: true
        });
        
        // Update progress during load
        state.currentModel.on("loaded", () => {
            elements.loadingBar.style.width = "100%";
        });
        
        // Wait for model to be ready
        await new Promise((resolve, reject) => {
            if (state.currentModel.loaded) {
                resolve();
            } else {
                state.currentModel.on("loaded", resolve);
                state.currentModel.on("error", reject);
            }
            
            // Progress updates
            let progress = 0;
            const progressInterval = setInterval(() => {
                if (progress < 90) {
                    progress += Math.random() * 10;
                    elements.loadingBar.style.width = `${progress}%`;
                }
            }, 200);
            
            state.currentModel.on("loaded", () => {
                clearInterval(progressInterval);
            });
        });
        
        // Fit to view
        state.viewer.cameraFlight.flyTo({
            aabb: state.viewer.scene.aabb,
            duration: 0.5
        });
        
        // Build tree view
        buildTreeView();
        
        // Show panels
        elements.treePanel.style.display = "flex";
        elements.propsPanel.style.display = "flex";
        
        // Hide loading
        elements.loadingOverlay.style.display = "none";
        listItem.classList.remove("loading");
        
    } catch (error) {
        console.error("Failed to load model:", error);
        elements.loadingText.textContent = `Fehler: ${error.message}`;
        elements.loadingBar.style.width = "0%";
        listItem.classList.remove("loading", "active");
        
        setTimeout(() => {
            elements.loadingOverlay.style.display = "none";
            elements.emptyState.style.display = "flex";
        }, 2000);
    }
}

// ============================================
// Build Tree View
// ============================================

function buildTreeView() {
    const metaScene = state.viewer.metaScene;
    if (!metaScene) {
        elements.treeContainer.innerHTML = '<p class="props-hint">Keine Strukturdaten</p>';
        return;
    }
    
    const rootMetaObject = metaScene.rootMetaObject;
    if (!rootMetaObject) {
        elements.treeContainer.innerHTML = '<p class="props-hint">Keine Strukturdaten</p>';
        return;
    }
    
    elements.treeContainer.innerHTML = "";
    buildTreeNode(rootMetaObject, elements.treeContainer);
}

function buildTreeNode(metaObject, parentElement) {
    const hasChildren = metaObject.children && metaObject.children.length > 0;
    
    const nodeDiv = document.createElement("div");
    nodeDiv.className = "tree-node";
    nodeDiv.dataset.objectId = metaObject.id;
    
    const headerDiv = document.createElement("div");
    headerDiv.className = "tree-node-header";
    
    // Toggle arrow
    const toggleSpan = document.createElement("span");
    toggleSpan.className = `tree-node-toggle ${hasChildren ? "" : "hidden"}`;
    toggleSpan.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg>`;
    
    // Icon based on IFC type
    const iconSpan = document.createElement("span");
    iconSpan.className = "tree-node-icon";
    iconSpan.innerHTML = getIfcTypeIcon(metaObject.type);
    
    // Label
    const labelSpan = document.createElement("span");
    labelSpan.className = "tree-node-label";
    labelSpan.textContent = metaObject.name || metaObject.type || metaObject.id;
    
    headerDiv.appendChild(toggleSpan);
    headerDiv.appendChild(iconSpan);
    headerDiv.appendChild(labelSpan);
    nodeDiv.appendChild(headerDiv);
    
    // Children container
    if (hasChildren) {
        const childrenDiv = document.createElement("div");
        childrenDiv.className = "tree-node-children";
        
        metaObject.children.forEach(child => {
            buildTreeNode(child, childrenDiv);
        });
        
        nodeDiv.appendChild(childrenDiv);
        
        // Toggle expand/collapse
        toggleSpan.addEventListener("click", (e) => {
            e.stopPropagation();
            toggleSpan.classList.toggle("expanded");
            childrenDiv.classList.toggle("expanded");
        });
    }
    
    // Click to select
    headerDiv.addEventListener("click", () => {
        selectObject(metaObject.id);
        
        // Highlight in tree
        elements.treeContainer.querySelectorAll(".tree-node-header.selected").forEach(el => {
            el.classList.remove("selected");
        });
        headerDiv.classList.add("selected");
    });
    
    parentElement.appendChild(nodeDiv);
}

function getIfcTypeIcon(type) {
    // Simple icons based on IFC type
    const icons = {
        IfcProject: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/></svg>`,
        IfcSite: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18M5 21V7l7-4 7 4v14"/></svg>`,
        IfcBuilding: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18M9 21V11h6v10M5 21V7h14v14"/></svg>`,
        IfcBuildingStorey: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="8" width="18" height="8"/></svg>`,
        IfcWall: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="4" height="16"/></svg>`,
        IfcDoor: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="3" width="12" height="18"/><circle cx="15" cy="12" r="1"/></svg>`,
        IfcWindow: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16"/><line x1="12" y1="4" x2="12" y2="20"/><line x1="4" y1="12" x2="20" y2="12"/></svg>`,
        IfcSlab: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="10" width="20" height="4"/></svg>`,
        IfcRoof: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12l9-9 9 9"/></svg>`,
        IfcStair: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20h4v-4h4v-4h4v-4h4"/></svg>`
    };
    
    return icons[type] || `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/></svg>`;
}

// ============================================
// Selection
// ============================================

function selectObject(objectId) {
    const scene = state.viewer.scene;
    
    // Clear previous selection
    if (state.selectedObjectId) {
        const prevEntity = scene.objects[state.selectedObjectId];
        if (prevEntity) {
            prevEntity.selected = false;
        }
    }
    
    // Select new object
    const entity = scene.objects[objectId];
    if (entity) {
        entity.selected = true;
        state.selectedObjectId = objectId;
        
        // Show properties
        showProperties(objectId);
        
        // Fly to object
        state.viewer.cameraFlight.flyTo({
            aabb: entity.aabb,
            duration: 0.3
        });
    }
}

function clearSelection() {
    if (state.selectedObjectId) {
        const entity = state.viewer.scene.objects[state.selectedObjectId];
        if (entity) {
            entity.selected = false;
        }
        state.selectedObjectId = null;
    }
    
    elements.propsContainer.innerHTML = '<p class="props-hint">Klicken Sie auf ein Element</p>';
    
    elements.treeContainer.querySelectorAll(".tree-node-header.selected").forEach(el => {
        el.classList.remove("selected");
    });
}

// ============================================
// Properties Panel
// ============================================

function showProperties(objectId) {
    const metaObject = state.viewer.metaScene?.metaObjects[objectId];
    
    if (!metaObject) {
        elements.propsContainer.innerHTML = '<p class="props-hint">Keine Eigenschaften verfügbar</p>';
        return;
    }
    
    let html = "";
    
    // Basic info
    html += `
        <div class="props-group">
            <div class="props-group-title">Allgemein</div>
            <div class="props-item">
                <span class="props-key">ID</span>
                <span class="props-value">${metaObject.id}</span>
            </div>
            <div class="props-item">
                <span class="props-key">Name</span>
                <span class="props-value">${metaObject.name || "-"}</span>
            </div>
            <div class="props-item">
                <span class="props-key">Typ</span>
                <span class="props-value">${metaObject.type || "-"}</span>
            </div>
        </div>
    `;
    
    // Property sets
    if (metaObject.propertySets) {
        metaObject.propertySets.forEach(pset => {
            html += `<div class="props-group"><div class="props-group-title">${pset.name || "Properties"}</div>`;
            
            if (pset.properties) {
                pset.properties.forEach(prop => {
                    html += `
                        <div class="props-item">
                            <span class="props-key">${prop.name}</span>
                            <span class="props-value">${prop.value ?? "-"}</span>
                        </div>
                    `;
                });
            }
            
            html += `</div>`;
        });
    }
    
    elements.propsContainer.innerHTML = html;
}

// ============================================
// Utilities
// ============================================

function formatFileSize(bytes) {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
}

// ============================================
// Initialize on DOM Ready
// ============================================

document.addEventListener("DOMContentLoaded", initViewer);
