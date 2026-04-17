import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { DataManager } from './dataManager.js';
import { NetworkAnalyzer } from './networkAnalyzer.js';
import { AnalyticsPanel } from './analyticsPanel.js';

class NetworkGraph {
    constructor() {
        this.container = document.getElementById('container');
        this.nodes = [];
        this.links = [];
        this.nodeObjects = [];
        this.linkObjects = [];
        this.dataset = 'social';
        this.layout = 'force3d';
        this.nodeCount = 80;
        this.linkDensity = 2;
        this.forceStrength = 0.5;
        this.highlightMode = false;
        this.selectedNode = null;
        this.clock = new THREE.Clock();
        this.frameCount = 0;
        this.lastTime = performance.now();
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        
        this.dataManager = new DataManager(this);
        this.analyzer = new NetworkAnalyzer(this);
        
        this.init();
        this.generateNetwork();
        this.setupEventListeners();
        this.setupDataControls();
        this.animate();
    }
    
    init() {
        this.scene = new THREE.Scene();
        
        this.camera = new THREE.PerspectiveCamera(
            60,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.set(0, 0, 150);
        
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.setClearColor(0x0a0a1a);
        this.container.appendChild(this.renderer.domElement);
        
        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);
        
        const pointLight = new THREE.PointLight(0xe91e63, 1, 200);
        pointLight.position.set(0, 0, 0);
        this.scene.add(pointLight);
        
        window.addEventListener('resize', () => this.onWindowResize());
        window.addEventListener('mousemove', (e) => this.onMouseMove(e));
        window.addEventListener('click', (e) => this.onClick(e));
    }
    
    generateNetwork() {
        this.clearNetwork();
        
        this.generateNodes();
        this.generateLinks();
        this.applyLayout();
        this.createVisuals();
        
        this.updateInfo();
    }
    
    loadNetworkData(nodes, links) {
        this.clearNetwork();
        
        this.nodes = nodes;
        this.links = links;
        this.nodeCount = nodes.length;
        
        this.applyLayout();
        this.createVisuals();
        this.updateInfo();
    }
    
    generateNodes() {
        this.nodes = [];
        
        const datasets = {
            social: () => this.generateSocialNetwork(),
            tech: () => this.generateTechNetwork(),
            biology: () => this.generateBiologyNetwork(),
            random: () => this.generateRandomNetwork()
        };
        
        datasets[this.dataset]();
    }
    
    generateSocialNetwork() {
        const names = ['Alice', 'Bob', 'Charlie', 'David', 'Eve', 'Frank', 'Grace', 'Henry', 'Ivy', 'Jack'];
        const groups = ['Family', 'Friends', 'Work', 'School'];
        
        for (let i = 0; i < this.nodeCount; i++) {
            this.nodes.push({
                id: i,
                name: names[i % names.length] + (Math.floor(i / names.length) || ''),
                group: groups[Math.floor(Math.random() * groups.length)],
                connections: 0,
                x: (Math.random() - 0.5) * 100,
                y: (Math.random() - 0.5) * 100,
                z: (Math.random() - 0.5) * 100,
                vx: 0, vy: 0, vz: 0
            });
        }
    }
    
    generateTechNetwork() {
        const techs = ['React', 'Vue', 'Angular', 'Node.js', 'Python', 'Go', 'Rust', 'Docker', 'K8s', 'AWS'];
        const categories = ['Frontend', 'Backend', 'DevOps', 'Database', 'Cloud'];
        
        for (let i = 0; i < this.nodeCount; i++) {
            this.nodes.push({
                id: i,
                name: techs[i % techs.length] + (Math.floor(i / techs.length) || ''),
                group: categories[Math.floor(Math.random() * categories.length)],
                connections: 0,
                x: (Math.random() - 0.5) * 100,
                y: (Math.random() - 0.5) * 100,
                z: (Math.random() - 0.5) * 100,
                vx: 0, vy: 0, vz: 0
            });
        }
    }
    
    generateBiologyNetwork() {
        const proteins = ['P53', 'BRCA1', 'EGFR', 'HER2', 'KRAS', 'BRAF', 'PIK3CA', 'PTEN', 'APC', 'VHL'];
        const types = ['Oncogene', 'Tumor Suppressor', 'Kinase', 'Receptor', 'Enzyme'];
        
        for (let i = 0; i < this.nodeCount; i++) {
            this.nodes.push({
                id: i,
                name: proteins[i % proteins.length] + (Math.floor(i / proteins.length) || ''),
                group: types[Math.floor(Math.random() * types.length)],
                connections: 0,
                x: (Math.random() - 0.5) * 100,
                y: (Math.random() - 0.5) * 100,
                z: (Math.random() - 0.5) * 100,
                vx: 0, vy: 0, vz: 0
            });
        }
    }
    
    generateRandomNetwork() {
        for (let i = 0; i < this.nodeCount; i++) {
            this.nodes.push({
                id: i,
                name: `Node ${i}`,
                group: `Group ${Math.floor(i / 10)}`,
                connections: 0,
                x: (Math.random() - 0.5) * 100,
                y: (Math.random() - 0.5) * 100,
                z: (Math.random() - 0.5) * 100,
                vx: 0, vy: 0, vz: 0
            });
        }
    }
    
    generateLinks() {
        this.links = [];
        
        for (let i = 0; i < this.nodes.length; i++) {
            const linkCount = Math.floor(Math.random() * this.linkDensity * 2) + 1;
            
            for (let j = 0; j < linkCount; j++) {
                const target = Math.floor(Math.random() * this.nodes.length);
                
                if (target !== i && !this.linkExists(i, target)) {
                    this.links.push({
                        source: i,
                        target: target
                    });
                    
                    this.nodes[i].connections++;
                    this.nodes[target].connections++;
                }
            }
        }
    }
    
    linkExists(source, target) {
        return this.links.some(link => 
            (link.source === source && link.target === target) ||
            (link.source === target && link.target === source)
        );
    }
    
    applyLayout() {
        const layouts = {
            force3d: () => this.forceDirectedLayout(),
            sphere: () => this.sphereLayout(),
            helix: () => this.helixLayout(),
            tree: () => this.treeLayout()
        };
        
        layouts[this.layout]();
    }
    
    forceDirectedLayout() {
        for (let iter = 0; iter < 100; iter++) {
            for (const node of this.nodes) {
                node.vx = 0;
                node.vy = 0;
                node.vz = 0;
                
                for (const other of this.nodes) {
                    if (node === other) continue;
                    
                    const dx = node.x - other.x;
                    const dy = node.y - other.y;
                    const dz = node.z - other.z;
                    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
                    
                    const force = 50 / (dist * dist) * this.forceStrength;
                    
                    node.vx += (dx / dist) * force;
                    node.vy += (dy / dist) * force;
                    node.vz += (dz / dist) * force;
                }
            }
            
            for (const link of this.links) {
                const source = this.nodes[link.source];
                const target = this.nodes[link.target];
                
                const dx = target.x - source.x;
                const dy = target.y - source.y;
                const dz = target.z - source.z;
                const dist = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
                
                const force = (dist - 15) * 0.05 * this.forceStrength;
                
                source.vx += (dx / dist) * force;
                source.vy += (dy / dist) * force;
                source.vz += (dz / dist) * force;
                
                target.vx -= (dx / dist) * force;
                target.vy -= (dy / dist) * force;
                target.vz -= (dz / dist) * force;
            }
            
            for (const node of this.nodes) {
                node.x += node.vx * 0.1;
                node.y += node.vy * 0.1;
                node.z += node.vz * 0.1;
            }
        }
    }
    
    sphereLayout() {
        const radius = 50;
        
        for (let i = 0; i < this.nodes.length; i++) {
            const phi = Math.acos(-1 + (2 * i) / this.nodes.length);
            const theta = Math.sqrt(this.nodes.length * Math.PI) * phi;
            
            this.nodes[i].x = radius * Math.cos(theta) * Math.sin(phi);
            this.nodes[i].y = radius * Math.sin(theta) * Math.sin(phi);
            this.nodes[i].z = radius * Math.cos(phi);
        }
    }
    
    helixLayout() {
        const radius = 30;
        const height = 80;
        
        for (let i = 0; i < this.nodes.length; i++) {
            const t = i / this.nodes.length;
            const angle = t * Math.PI * 8;
            
            this.nodes[i].x = radius * Math.cos(angle);
            this.nodes[i].y = (t - 0.5) * height;
            this.nodes[i].z = radius * Math.sin(angle);
        }
    }
    
    treeLayout() {
        const levels = Math.ceil(Math.log2(this.nodes.length + 1));
        
        for (let i = 0; i < this.nodes.length; i++) {
            const level = Math.floor(Math.log2(i + 1));
            const posInLevel = i - (Math.pow(2, level) - 1);
            const levelWidth = Math.pow(2, level);
            
            this.nodes[i].x = ((posInLevel + 0.5) / levelWidth - 0.5) * 100;
            this.nodes[i].y = (0.5 - level / levels) * 80;
            this.nodes[i].z = 0;
        }
    }
    
    createVisuals() {
        this.createNodes();
        this.createLinks();
    }
    
    createNodes() {
        const groupColors = {
            'Family': 0xe91e63,
            'Friends': 0x9c27b0,
            'Work': 0x2196f3,
            'School': 0x4caf50,
            'Frontend': 0x00bcd4,
            'Backend': 0xff9800,
            'DevOps': 0x795548,
            'Database': 0x607d8b,
            'Cloud': 0x3f51b5,
            'Oncogene': 0xf44336,
            'Tumor Suppressor': 0x4caf50,
            'Kinase': 0xffeb3b,
            'Receptor': 0x9c27b0,
            'Enzyme': 0x00bcd4,
            'default': 0x888888
        };
        
        for (const node of this.nodes) {
            const size = 1 + node.connections * 0.3;
            const geometry = new THREE.SphereGeometry(size, 16, 16);
            
            const color = groupColors[node.group] || 0xe91e63;
            const material = new THREE.MeshPhongMaterial({
                color: color,
                emissive: color,
                emissiveIntensity: 0.3,
                shininess: 100
            });
            
            const mesh = new THREE.Mesh(geometry, material);
            mesh.position.set(node.x, node.y, node.z);
            mesh.userData = node;
            
            this.nodeObjects.push(mesh);
            this.scene.add(mesh);
        }
    }
    
    createLinks() {
        const material = new THREE.LineBasicMaterial({
            color: 0x444444,
            transparent: true,
            opacity: 0.3
        });
        
        for (const link of this.links) {
            const source = this.nodes[link.source];
            const target = this.nodes[link.target];
            
            const geometry = new THREE.BufferGeometry();
            const positions = new Float32Array([
                source.x, source.y, source.z,
                target.x, target.y, target.z
            ]);
            
            geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            
            const line = new THREE.Line(geometry, material.clone());
            line.userData = { source: link.source, target: link.target };
            
            this.linkObjects.push(line);
            this.scene.add(line);
        }
    }
    
    clearNetwork() {
        for (const node of this.nodeObjects) {
            this.scene.remove(node);
            node.geometry.dispose();
            node.material.dispose();
        }
        
        for (const link of this.linkObjects) {
            this.scene.remove(link);
            link.geometry.dispose();
            link.material.dispose();
        }
        
        this.nodeObjects = [];
        this.linkObjects = [];
        this.nodes = [];
        this.links = [];
    }
    
    setupEventListeners() {
        document.getElementById('dataset').addEventListener('change', (e) => {
            this.dataset = e.target.value;
            this.generateNetwork();
        });
        
        document.getElementById('layout').addEventListener('change', (e) => {
            this.layout = e.target.value;
            this.generateNetwork();
        });
        
        document.getElementById('nodeCount').addEventListener('input', (e) => {
            this.nodeCount = parseInt(e.target.value);
        });
        
        document.getElementById('linkDensity').addEventListener('input', (e) => {
            this.linkDensity = parseFloat(e.target.value);
        });
        
        document.getElementById('forceStrength').addEventListener('input', (e) => {
            this.forceStrength = parseFloat(e.target.value);
        });
        
        document.getElementById('generateBtn').addEventListener('click', () => {
            this.generateNetwork();
        });
        
        document.getElementById('highlightBtn').addEventListener('click', (e) => {
            this.highlightMode = !this.highlightMode;
            e.target.classList.toggle('active');
        });
    }
    
    setupDataControls() {
        const controlsDiv = document.getElementById('controls');
        
        const dataControls = document.createElement('div');
        dataControls.className = 'control-group data-controls';
        dataControls.innerHTML = `
            <label>数据操作</label>
            <div class="btn-group">
                <button id="importBtn" class="btn btn-small">导入数据</button>
                <button id="exportBtn" class="btn btn-small">导出数据</button>
            </div>
            <input type="file" id="importFile" accept=".json,.csv,.graphml,.xml" style="display: none;">
            <div class="export-options" id="exportOptions" style="display: none;">
                <button class="btn btn-small export-format" data-format="json">JSON</button>
                <button class="btn btn-small export-format" data-format="csv">CSV</button>
                <button class="btn btn-small export-format" data-format="graphml">GraphML</button>
            </div>
        `;
        
        const analyticsControl = document.createElement('div');
        analyticsControl.className = 'control-group';
        analyticsControl.innerHTML = `
            <button id="analyticsBtn" class="btn">网络分析</button>
        `;
        
        controlsDiv.appendChild(dataControls);
        controlsDiv.appendChild(analyticsControl);
        
        this.analyticsPanel = new AnalyticsPanel(this, this.analyzer);
        
        document.getElementById('importBtn').addEventListener('click', () => {
            document.getElementById('importFile').click();
        });
        
        document.getElementById('importFile').addEventListener('change', (e) => {
            this.handleImport(e.target.files[0]);
        });
        
        document.getElementById('exportBtn').addEventListener('click', () => {
            const exportOptions = document.getElementById('exportOptions');
            exportOptions.style.display = exportOptions.style.display === 'none' ? 'flex' : 'none';
        });
        
        document.querySelectorAll('.export-format').forEach(btn => {
            btn.addEventListener('click', () => {
                this.handleExport(btn.dataset.format);
                document.getElementById('exportOptions').style.display = 'none';
            });
        });
        
        document.getElementById('analyticsBtn').addEventListener('click', () => {
            console.log('网络分析按钮被点击');
            if (this.analyticsPanel) {
                this.analyticsPanel.toggle();
            } else {
                console.error('analyticsPanel 未初始化');
            }
        });
    }
    
    async handleImport(file) {
        if (!file) return;
        
        try {
            const content = await file.text();
            const extension = file.name.split('.').pop().toLowerCase();
            
            let data;
            switch (extension) {
                case 'json':
                    data = this.dataManager.importFromJSON(content);
                    break;
                case 'csv':
                    data = this.dataManager.importFromCSV(content);
                    break;
                case 'graphml':
                case 'xml':
                    data = this.dataManager.importFromGraphML(content);
                    break;
                default:
                    throw new Error('不支持的文件格式');
            }
            
            this.loadNetworkData(data.nodes, data.links);
            alert(`成功导入 ${data.nodes.length} 个节点和 ${data.links.length} 条边`);
        } catch (error) {
            alert(`导入失败: ${error.message}`);
        }
        
        document.getElementById('importFile').value = '';
    }
    
    handleExport(format) {
        try {
            let content, filename, mimeType;
            
            switch (format) {
                case 'json':
                    content = this.dataManager.exportToJSON();
                    filename = 'network.json';
                    mimeType = 'application/json';
                    break;
                case 'csv':
                    content = this.dataManager.exportToCSV();
                    filename = 'network.csv';
                    mimeType = 'text/csv';
                    break;
                case 'graphml':
                    content = this.dataManager.exportToGraphML();
                    filename = 'network.graphml';
                    mimeType = 'application/xml';
                    break;
                default:
                    throw new Error('不支持的导出格式');
            }
            
            this.dataManager.downloadFile(content, filename, mimeType);
        } catch (error) {
            alert(`导出失败: ${error.message}`);
        }
    }
    
    onMouseMove(event) {
        this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
        
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.nodeObjects);
        
        const tooltip = document.getElementById('tooltip');
        
        if (intersects.length > 0) {
            const node = intersects[0].object.userData;
            tooltip.style.display = 'block';
            tooltip.style.left = event.clientX + 15 + 'px';
            tooltip.style.top = event.clientY + 15 + 'px';
            tooltip.innerHTML = `
                <div class="name">${node.name}</div>
                <div class="detail">分组: ${node.group}</div>
                <div class="detail">连接数: ${node.connections}</div>
            `;
            
            document.body.style.cursor = 'pointer';
        } else {
            tooltip.style.display = 'none';
            document.body.style.cursor = 'default';
        }
    }
    
    onClick(event) {
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.nodeObjects);
        
        if (intersects.length > 0 && this.highlightMode) {
            const clickedNode = intersects[0].object.userData;
            this.highlightConnections(clickedNode.id);
        } else {
            this.resetHighlight();
        }
    }
    
    highlightConnections(nodeId) {
        const connectedNodes = new Set([nodeId]);
        
        for (const link of this.links) {
            if (link.source === nodeId) connectedNodes.add(link.target);
            if (link.target === nodeId) connectedNodes.add(link.source);
        }
        
        for (let i = 0; i < this.nodeObjects.length; i++) {
            const node = this.nodeObjects[i];
            if (connectedNodes.has(i)) {
                node.material.opacity = 1;
                node.material.emissiveIntensity = 0.5;
            } else {
                node.material.opacity = 0.2;
                node.material.emissiveIntensity = 0.1;
            }
            node.material.transparent = true;
        }
        
        for (const linkObj of this.linkObjects) {
            if (linkObj.userData.source === nodeId || linkObj.userData.target === nodeId) {
                linkObj.material.opacity = 0.8;
                linkObj.material.color.setHex(0xe91e63);
            } else {
                linkObj.material.opacity = 0.1;
                linkObj.material.color.setHex(0x444444);
            }
        }
    }
    
    resetHighlight() {
        for (const node of this.nodeObjects) {
            node.material.opacity = 1;
            node.material.emissiveIntensity = 0.3;
            node.material.transparent = false;
        }
        
        for (const link of this.linkObjects) {
            link.material.opacity = 0.3;
            link.material.color.setHex(0x444444);
        }
    }
    
    updateInfo() {
        document.getElementById('nodeInfo').textContent = `节点: ${this.nodes.length}`;
        document.getElementById('linkInfo').textContent = `连接: ${this.links.length}`;
    }
    
    updateFPS() {
        this.frameCount++;
        const currentTime = performance.now();
        
        if (currentTime - this.lastTime >= 1000) {
            document.getElementById('fps').textContent = `FPS: ${this.frameCount}`;
            this.frameCount = 0;
            this.lastTime = currentTime;
        }
    }
    
    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
    
    animate() {
        requestAnimationFrame(() => this.animate());
        
        const time = this.clock.getElapsedTime();
        
        for (const node of this.nodeObjects) {
            node.rotation.y = time * 0.5;
        }
        
        this.controls.update();
        this.updateFPS();
        
        this.renderer.render(this.scene, this.camera);
    }
}

new NetworkGraph();
