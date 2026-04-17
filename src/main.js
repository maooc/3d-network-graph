import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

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
        this.stats = null;
        this.charts = {};
        
        this.init();
        this.generateNetwork();
        this.setupEventListeners();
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
            'Enzyme': 0x00bcd4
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
        
        this.setupImportExportListeners();
        this.setupStatsListeners();
    }
    
    setupImportExportListeners() {
        const importBtn = document.getElementById('importBtn');
        const importFile = document.getElementById('importFile');
        
        importBtn.addEventListener('click', () => {
            importFile.click();
        });
        
        importFile.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                this.importData(file);
            }
        });
        
        document.getElementById('exportBtn').addEventListener('click', () => {
            this.exportData();
        });
    }
    
    setupStatsListeners() {
        document.getElementById('analyzeBtn').addEventListener('click', () => {
            this.analyzeNetwork();
        });
        
        document.getElementById('showStatsBtn').addEventListener('click', () => {
            this.toggleStatsPanel();
        });
        
        document.getElementById('closeStatsBtn').addEventListener('click', () => {
            this.toggleStatsPanel();
        });
        
        document.getElementById('calcPathBtn').addEventListener('click', () => {
            this.calculateShortestPath();
        });
    }
    
    async importData(file) {
        const format = document.getElementById('importFormat').value;
        const reader = new FileReader();
        
        reader.onload = (e) => {
            try {
                const content = e.target.result;
                let data;
                
                switch (format) {
                    case 'json':
                        data = this.parseJSON(content);
                        break;
                    case 'csv':
                        data = this.parseCSV(content);
                        break;
                    case 'graphml':
                        data = this.parseGraphML(content);
                        break;
                }
                
                if (data) {
                    this.loadImportedData(data);
                    alert('数据导入成功！');
                }
            } catch (error) {
                alert('导入失败：' + error.message);
            }
        };
        
        reader.readAsText(file);
    }
    
    parseJSON(content) {
        const json = JSON.parse(content);
        
        if (json.nodes && json.links) {
            return json;
        } else if (Array.isArray(json)) {
            const nodes = [];
            const links = [];
            
            json.forEach((item, index) => {
                nodes.push({
                    id: index,
                    name: item.name || item.label || `Node ${index}`,
                    group: item.group || item.type || 'Default',
                    connections: 0
                });
                
                if (item.connections || item.neighbors) {
                    const neighbors = item.connections || item.neighbors;
                    neighbors.forEach(target => {
                        if (target > index) {
                            links.push({ source: index, target });
                        }
                    });
                }
            });
            
            return { nodes, links };
        }
        
        throw new Error('无法识别的JSON格式');
    }
    
    parseCSV(content) {
        const lines = content.trim().split('\n');
        const nodes = [];
        const links = [];
        const nodeMap = new Map();
        
        const isEdgeList = lines[0].includes(',') && lines[0].split(',').length >= 2;
        
        if (isEdgeList) {
            lines.forEach((line, index) => {
                if (index === 0 && (line.includes('source') || line.includes('from'))) return;
                
                const parts = line.split(',').map(p => p.trim());
                if (parts.length >= 2) {
                    const sourceName = parts[0];
                    const targetName = parts[1];
                    
                    if (!nodeMap.has(sourceName)) {
                        const id = nodes.length;
                        nodeMap.set(sourceName, id);
                        nodes.push({
                            id,
                            name: sourceName,
                            group: parts[2] || 'Default',
                            connections: 0
                        });
                    }
                    
                    if (!nodeMap.has(targetName)) {
                        const id = nodes.length;
                        nodeMap.set(targetName, id);
                        nodes.push({
                            id,
                            name: targetName,
                            group: parts[3] || 'Default',
                            connections: 0
                        });
                    }
                    
                    links.push({
                        source: nodeMap.get(sourceName),
                        target: nodeMap.get(targetName)
                    });
                }
            });
        } else {
            lines.forEach((line, index) => {
                if (index === 0) return;
                
                const parts = line.split(',').map(p => p.trim());
                if (parts.length >= 1) {
                    nodes.push({
                        id: index - 1,
                        name: parts[0],
                        group: parts[1] || 'Default',
                        connections: 0
                    });
                }
            });
        }
        
        return { nodes, links };
    }
    
    parseGraphML(content) {
        const parser = new DOMParser();
        const doc = parser.parseFromString(content, 'text/xml');
        
        const nodes = [];
        const links = [];
        const nodeMap = new Map();
        
        const nodeElements = doc.querySelectorAll('node');
        nodeElements.forEach((nodeEl, index) => {
            const id = nodeEl.getAttribute('id');
            const nameEl = nodeEl.querySelector('data[key="name"], data[key="label"]');
            const groupEl = nodeEl.querySelector('data[key="group"], data[key="type"]');
            
            nodeMap.set(id, index);
            nodes.push({
                id: index,
                originalId: id,
                name: nameEl ? nameEl.textContent : `Node ${index}`,
                group: groupEl ? groupEl.textContent : 'Default',
                connections: 0
            });
        });
        
        const edgeElements = doc.querySelectorAll('edge');
        edgeElements.forEach(edgeEl => {
            const source = edgeEl.getAttribute('source');
            const target = edgeEl.getAttribute('target');
            
            if (nodeMap.has(source) && nodeMap.has(target)) {
                links.push({
                    source: nodeMap.get(source),
                    target: nodeMap.get(target)
                });
            }
        });
        
        return { nodes, links };
    }
    
    loadImportedData(data) {
        this.clearNetwork();
        
        this.nodes = data.nodes.map((node, index) => ({
            ...node,
            id: index,
            connections: 0,
            x: (Math.random() - 0.5) * 100,
            y: (Math.random() - 0.5) * 100,
            z: (Math.random() - 0.5) * 100,
            vx: 0, vy: 0, vz: 0
        }));
        
        this.links = data.links.map(link => ({
            source: typeof link.source === 'object' ? link.source.id : link.source,
            target: typeof link.target === 'object' ? link.target.id : link.target
        }));
        
        this.links.forEach(link => {
            if (this.nodes[link.source]) this.nodes[link.source].connections++;
            if (this.nodes[link.target]) this.nodes[link.target].connections++;
        });
        
        this.applyLayout();
        this.createVisuals();
        this.updateInfo();
    }
    
    exportData() {
        const format = document.getElementById('exportFormat').value;
        let content, filename, mimeType;
        
        const exportNodes = this.nodes.map(node => ({
            id: node.id,
            name: node.name,
            group: node.group,
            connections: node.connections
        }));
        
        const exportLinks = this.links.map(link => ({
            source: link.source,
            target: link.target
        }));
        
        switch (format) {
            case 'json':
                content = JSON.stringify({ nodes: exportNodes, links: exportLinks }, null, 2);
                filename = 'network.json';
                mimeType = 'application/json';
                break;
                
            case 'csv':
                content = this.exportAsCSV(exportNodes, exportLinks);
                filename = 'network.csv';
                mimeType = 'text/csv';
                break;
                
            case 'graphml':
                content = this.exportAsGraphML(exportNodes, exportLinks);
                filename = 'network.graphml';
                mimeType = 'application/xml';
                break;
        }
        
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
    }
    
    exportAsCSV(nodes, links) {
        let csv = 'source,target\n';
        
        links.forEach(link => {
            const sourceName = nodes[link.source] ? nodes[link.source].name : link.source;
            const targetName = nodes[link.target] ? nodes[link.target].name : link.target;
            csv += `${sourceName},${targetName}\n`;
        });
        
        return csv;
    }
    
    exportAsGraphML(nodes, links) {
        let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
        xml += '<graphml xmlns="http://graphml.graphdrawing.org/xmlns">\n';
        xml += '  <key id="name" for="node" attr.name="name" attr.type="string"/>\n';
        xml += '  <key id="group" for="node" attr.name="group" attr.type="string"/>\n';
        xml += '  <graph id="G" edgedefault="undirected">\n';
        
        nodes.forEach(node => {
            xml += `    <node id="${node.id}">\n`;
            xml += `      <data key="name">${node.name}</data>\n`;
            xml += `      <data key="group">${node.group}</data>\n`;
            xml += `    </node>\n`;
        });
        
        links.forEach((link, index) => {
            xml += `    <edge id="e${index}" source="${link.source}" target="${link.target}"/>\n`;
        });
        
        xml += '  </graph>\n';
        xml += '</graphml>';
        
        return xml;
    }
    
    analyzeNetwork() {
        this.stats = {
            nodeCount: this.nodes.length,
            edgeCount: this.links.length,
            degreeDistribution: this.calculateDegreeDistribution(),
            clusteringCoefficients: this.calculateClusteringCoefficients(),
            communities: this.detectCommunities()
        };
        
        this.stats.avgDegree = this.calculateAverageDegree();
        this.stats.avgClustering = this.calculateAverageClustering();
    }
    
    calculateDegreeDistribution() {
        const degrees = new Map();
        
        this.nodes.forEach(node => {
            degrees.set(node.id, 0);
        });
        
        this.links.forEach(link => {
            degrees.set(link.source, (degrees.get(link.source) || 0) + 1);
            degrees.set(link.target, (degrees.get(link.target) || 0) + 1);
        });
        
        const distribution = {};
        degrees.forEach(degree => {
            distribution[degree] = (distribution[degree] || 0) + 1;
        });
        
        return distribution;
    }
    
    calculateClusteringCoefficients() {
        const coefficients = [];
        const adjacency = this.buildAdjacencyList();
        
        this.nodes.forEach(node => {
            const neighbors = adjacency.get(node.id) || new Set();
            const neighborArray = Array.from(neighbors);
            
            if (neighborArray.length < 2) {
                coefficients.push({ nodeId: node.id, coefficient: 0 });
                return;
            }
            
            let triangles = 0;
            let possibleTriangles = (neighborArray.length * (neighborArray.length - 1)) / 2;
            
            for (let i = 0; i < neighborArray.length; i++) {
                for (let j = i + 1; j < neighborArray.length; j++) {
                    const ni = neighborArray[i];
                    const nj = neighborArray[j];
                    if (adjacency.get(ni)?.has(nj)) {
                        triangles++;
                    }
                }
            }
            
            const coefficient = possibleTriangles > 0 ? triangles / possibleTriangles : 0;
            coefficients.push({ nodeId: node.id, coefficient });
        });
        
        return coefficients;
    }
    
    buildAdjacencyList() {
        const adjacency = new Map();
        
        this.nodes.forEach(node => {
            adjacency.set(node.id, new Set());
        });
        
        this.links.forEach(link => {
            adjacency.get(link.source)?.add(link.target);
            adjacency.get(link.target)?.add(link.source);
        });
        
        return adjacency;
    }
    
    detectCommunities() {
        const adjacency = this.buildAdjacencyList();
        const communities = new Map();
        let communityId = 0;
        
        const visited = new Set();
        
        this.nodes.forEach(node => {
            if (!visited.has(node.id)) {
                const community = this.bfsCommunity(node.id, adjacency, visited);
                community.forEach(nodeId => {
                    communities.set(nodeId, communityId);
                });
                communityId++;
            }
        });
        
        const communitySizes = {};
        communities.forEach(comm => {
            communitySizes[comm] = (communitySizes[comm] || 0) + 1;
        });
        
        return {
            assignments: communities,
            count: communityId,
            sizes: communitySizes
        };
    }
    
    bfsCommunity(startNode, adjacency, visited) {
        const community = new Set();
        const queue = [startNode];
        
        while (queue.length > 0) {
            const node = queue.shift();
            
            if (visited.has(node)) continue;
            
            visited.add(node);
            community.add(node);
            
            const neighbors = adjacency.get(node) || new Set();
            neighbors.forEach(neighbor => {
                if (!visited.has(neighbor)) {
                    queue.push(neighbor);
                }
            });
        }
        
        return community;
    }
    
    calculateAverageDegree() {
        const distribution = this.stats.degreeDistribution;
        let totalDegree = 0;
        let count = 0;
        
        Object.entries(distribution).forEach(([degree, frequency]) => {
            totalDegree += parseInt(degree) * frequency;
            count += frequency;
        });
        
        return count > 0 ? (totalDegree / count).toFixed(2) : 0;
    }
    
    calculateAverageClustering() {
        const coefficients = this.stats.clusteringCoefficients;
        const sum = coefficients.reduce((acc, item) => acc + item.coefficient, 0);
        return coefficients.length > 0 ? (sum / coefficients.length).toFixed(4) : 0;
    }
    
    calculateShortestPath() {
        const sourceId = parseInt(document.getElementById('sourceNode').value);
        const targetId = parseInt(document.getElementById('targetNode').value);
        const resultDiv = document.getElementById('pathResult');
        
        if (isNaN(sourceId) || isNaN(targetId)) {
            resultDiv.className = 'path-result error';
            resultDiv.textContent = '请输入有效的节点ID';
            return;
        }
        
        if (sourceId < 0 || sourceId >= this.nodes.length || 
            targetId < 0 || targetId >= this.nodes.length) {
            resultDiv.className = 'path-result error';
            resultDiv.textContent = '节点ID超出范围';
            return;
        }
        
        if (sourceId === targetId) {
            resultDiv.className = 'path-result success';
            resultDiv.textContent = '源节点和目标节点相同';
            return;
        }
        
        const adjacency = this.buildAdjacencyList();
        const { distance, path } = this.bfsShortestPath(sourceId, targetId, adjacency);
        
        if (distance === -1) {
            resultDiv.className = 'path-result error';
            resultDiv.textContent = '两个节点之间不存在路径';
        } else {
            resultDiv.className = 'path-result success';
            const pathNames = path.map(id => this.nodes[id].name);
            resultDiv.innerHTML = `
                <strong>最短路径长度：</strong>${distance}<br>
                <strong>路径：</strong>${pathNames.join(' → ')}
            `;
        }
    }
    
    bfsShortestPath(source, target, adjacency) {
        const visited = new Map();
        const queue = [{ node: source, distance: 0, path: [source] }];
        visited.set(source, true);
        
        while (queue.length > 0) {
            const { node, distance, path } = queue.shift();
            
            if (node === target) {
                return { distance, path };
            }
            
            const neighbors = adjacency.get(node) || new Set();
            neighbors.forEach(neighbor => {
                if (!visited.has(neighbor)) {
                    visited.set(neighbor, true);
                    queue.push({
                        node: neighbor,
                        distance: distance + 1,
                        path: [...path, neighbor]
                    });
                }
            });
        }
        
        return { distance: -1, path: [] };
    }
    
    toggleStatsPanel() {
        const panel = document.getElementById('statsPanel');
        panel.classList.toggle('open');
        
        if (panel.classList.contains('open')) {
            if (!this.stats) {
                this.analyzeNetwork();
            }
            this.updateStatsDisplay();
        }
    }
    
    updateStatsDisplay() {
        if (!this.stats) return;
        
        document.getElementById('statNodes').textContent = this.stats.nodeCount;
        document.getElementById('statEdges').textContent = this.stats.edgeCount;
        document.getElementById('statAvgDegree').textContent = this.stats.avgDegree;
        document.getElementById('statClustering').textContent = this.stats.avgClustering;
        document.getElementById('statCommunities').textContent = this.stats.communities.count;
        
        this.renderCharts();
    }
    
    renderCharts() {
        this.renderDegreeChart();
        this.renderClusteringChart();
        this.renderCommunityChart();
    }
    
    renderDegreeChart() {
        const ctx = document.getElementById('degreeChart').getContext('2d');
        
        if (this.charts.degree) {
            this.charts.degree.destroy();
        }
        
        const distribution = this.stats.degreeDistribution;
        const labels = Object.keys(distribution).sort((a, b) => parseInt(a) - parseInt(b));
        const data = labels.map(k => distribution[k]);
        
        this.charts.degree = new Chart(ctx, {
            type: 'bar',
            data: {
                labels,
                datasets: [{
                    label: '节点数量',
                    data,
                    backgroundColor: 'rgba(233, 30, 99, 0.6)',
                    borderColor: 'rgba(233, 30, 99, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: '度数',
                            color: '#fff'
                        },
                        ticks: { color: '#aaa' },
                        grid: { color: 'rgba(255, 255, 255, 0.1)' }
                    },
                    y: {
                        title: {
                            display: true,
                            text: '节点数量',
                            color: '#fff'
                        },
                        ticks: { color: '#aaa' },
                        grid: { color: 'rgba(255, 255, 255, 0.1)' }
                    }
                }
            }
        });
    }
    
    renderClusteringChart() {
        const ctx = document.getElementById('clusteringChart').getContext('2d');
        
        if (this.charts.clustering) {
            this.charts.clustering.destroy();
        }
        
        const coefficients = this.stats.clusteringCoefficients;
        const bins = {};
        const binSize = 0.1;
        
        coefficients.forEach(item => {
            const bin = Math.floor(item.coefficient / binSize) * binSize;
            const binLabel = bin.toFixed(1) + '-' + (bin + binSize).toFixed(1);
            bins[binLabel] = (bins[binLabel] || 0) + 1;
        });
        
        const labels = Object.keys(bins).sort();
        const data = labels.map(k => bins[k]);
        
        this.charts.clustering = new Chart(ctx, {
            type: 'bar',
            data: {
                labels,
                datasets: [{
                    label: '节点数量',
                    data,
                    backgroundColor: 'rgba(156, 39, 176, 0.6)',
                    borderColor: 'rgba(156, 39, 176, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: '聚类系数',
                            color: '#fff'
                        },
                        ticks: { color: '#aaa' },
                        grid: { color: 'rgba(255, 255, 255, 0.1)' }
                    },
                    y: {
                        title: {
                            display: true,
                            text: '节点数量',
                            color: '#fff'
                        },
                        ticks: { color: '#aaa' },
                        grid: { color: 'rgba(255, 255, 255, 0.1)' }
                    }
                }
            }
        });
    }
    
    renderCommunityChart() {
        const ctx = document.getElementById('communityChart').getContext('2d');
        
        if (this.charts.community) {
            this.charts.community.destroy();
        }
        
        const sizes = this.stats.communities.sizes;
        const labels = Object.keys(sizes).map(k => `社区 ${parseInt(k) + 1}`);
        const data = Object.values(sizes);
        
        const colors = [
            'rgba(233, 30, 99, 0.6)',
            'rgba(156, 39, 176, 0.6)',
            'rgba(33, 150, 243, 0.6)',
            'rgba(76, 175, 80, 0.6)',
            'rgba(255, 152, 0, 0.6)',
            'rgba(0, 188, 212, 0.6)',
            'rgba(255, 87, 34, 0.6)',
            'rgba(63, 81, 181, 0.6)',
            'rgba(139, 195, 74, 0.6)',
            'rgba(244, 67, 54, 0.6)'
        ];
        
        this.charts.community = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels,
                datasets: [{
                    data,
                    backgroundColor: colors.slice(0, data.length),
                    borderColor: 'rgba(10, 10, 26, 1)',
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right',
                        labels: {
                            color: '#fff',
                            padding: 10
                        }
                    }
                }
            }
        });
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
