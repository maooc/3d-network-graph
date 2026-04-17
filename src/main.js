import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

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
        
        document.getElementById('importBtn').addEventListener('click', () => {
            this.importData();
        });
        
        document.getElementById('exportBtn').addEventListener('click', () => {
            this.exportData();
        });
        
        document.getElementById('analyzeBtn').addEventListener('click', () => {
            this.analyzeNetwork();
        });
        
        document.getElementById('closePanel').addEventListener('click', () => {
            document.getElementById('analysisPanel').classList.remove('active');
        });
    }
    
    importData() {
        const fileInput = document.getElementById('importFile');
        const file = fileInput.files[0];
        
        if (!file) {
            alert('请先选择一个文件');
            return;
        }
        
        const reader = new FileReader();
        const extension = file.name.split('.').pop().toLowerCase();
        
        reader.onload = (e) => {
            try {
                let data;
                
                switch (extension) {
                    case 'json':
                        data = this.parseJSON(e.target.result);
                        break;
                    case 'csv':
                        data = this.parseCSV(e.target.result);
                        break;
                    case 'graphml':
                        data = this.parseGraphML(e.target.result);
                        break;
                    default:
                        throw new Error('不支持的文件格式');
                }
                
                this.loadNetworkData(data);
                alert('数据导入成功！');
            } catch (error) {
                alert('导入失败: ' + error.message);
            }
        };
        
        reader.readAsText(file);
    }
    
    parseJSON(content) {
        const data = JSON.parse(content);
        
        if (!data.nodes || !Array.isArray(data.nodes)) {
            throw new Error('JSON格式错误: 缺少nodes数组');
        }
        
        return {
            nodes: data.nodes,
            links: data.links || []
        };
    }
    
    parseCSV(content) {
        const lines = content.trim().split('\n');
        const headers = lines[0].split(',').map(h => h.trim());
        
        const isNodeCSV = headers.includes('id') && headers.includes('name');
        
        if (isNodeCSV) {
            const nodes = [];
            const links = [];
            
            for (let i = 1; i < lines.length; i++) {
                const values = lines[i].split(',').map(v => v.trim());
                const row = {};
                headers.forEach((h, idx) => row[h] = values[idx]);
                
                if (row.id !== undefined && row.name) {
                    nodes.push({
                        id: parseInt(row.id),
                        name: row.name,
                        group: row.group || 'Group 0',
                        connections: 0
                    });
                }
                
                if (row.source !== undefined && row.target !== undefined) {
                    links.push({
                        source: parseInt(row.source),
                        target: parseInt(row.target)
                    });
                }
            }
            
            return { nodes, links };
        } else {
            throw new Error('CSV格式错误');
        }
    }
    
    parseGraphML(content) {
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(content, 'text/xml');
        
        const nodeElements = xmlDoc.querySelectorAll('node');
        const edgeElements = xmlDoc.querySelectorAll('edge');
        
        const nodes = Array.from(nodeElements).map((node, idx) => ({
            id: idx,
            name: node.getAttribute('id') || `Node ${idx}`,
            group: 'Group 0',
            connections: 0
        }));
        
        const nodeIdMap = {};
        nodeElements.forEach((node, idx) => {
            nodeIdMap[node.getAttribute('id')] = idx;
        });
        
        const links = Array.from(edgeElements).map(edge => ({
            source: nodeIdMap[edge.getAttribute('source')],
            target: nodeIdMap[edge.getAttribute('target')]
        }));
        
        return { nodes, links };
    }
    
    loadNetworkData(data) {
        this.clearNetwork();
        
        this.nodes = data.nodes.map((node, idx) => ({
            ...node,
            id: idx,
            connections: 0,
            x: (Math.random() - 0.5) * 100,
            y: (Math.random() - 0.5) * 100,
            z: (Math.random() - 0.5) * 100,
            vx: 0, vy: 0, vz: 0
        }));
        
        this.links = data.links.filter(link => 
            link.source < this.nodes.length && link.target < this.nodes.length
        );
        
        for (const link of this.links) {
            this.nodes[link.source].connections++;
            this.nodes[link.target].connections++;
        }
        
        this.applyLayout();
        this.createVisuals();
        this.updateInfo();
    }
    
    exportData() {
        const format = document.getElementById('exportFormat').value;
        let content, filename, mimeType;
        
        switch (format) {
            case 'json':
                content = this.exportJSON();
                filename = 'network.json';
                mimeType = 'application/json';
                break;
            case 'csv':
                content = this.exportCSV();
                filename = 'network.csv';
                mimeType = 'text/csv';
                break;
            case 'graphml':
                content = this.exportGraphML();
                filename = 'network.graphml';
                mimeType = 'application/xml';
                break;
        }
        
        this.downloadFile(content, filename, mimeType);
    }
    
    exportJSON() {
        return JSON.stringify({
            nodes: this.nodes.map(n => ({
                id: n.id,
                name: n.name,
                group: n.group
            })),
            links: this.links
        }, null, 2);
    }
    
    exportCSV() {
        let csv = 'id,name,group,source,target\n';
        this.nodes.forEach(node => {
            csv += `${node.id},"${node.name}","${node.group}",,\n`;
        });
        this.links.forEach(link => {
            csv += `,,,"${link.source}","${link.target}"\n`;
        });
        return csv;
    }
    
    exportGraphML() {
        let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
        xml += '<graphml xmlns="http://graphml.graphdrawing.org/xmlns">\n';
        xml += '  <graph id="G" edgedefault="undirected">\n';
        
        this.nodes.forEach(node => {
            xml += `    <node id="n${node.id}"/>\n`;
        });
        
        this.links.forEach((link, idx) => {
            xml += `    <edge id="e${idx}" source="n${link.source}" target="n${link.target}"/>\n`;
        });
        
        xml += '  </graph>\n';
        xml += '</graphml>';
        return xml;
    }
    
    downloadFile(content, filename, mimeType) {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
    }
    
    analyzeNetwork() {
        const stats = this.calculateNetworkStats();
        this.displayBasicStats(stats);
        
        document.getElementById('analysisPanel').classList.add('active');
        
        setTimeout(() => {
            this.drawDegreeChart(stats.degreeDistribution);
            this.drawClusteringChart(stats.clusteringCoefficients);
            this.drawPathChart(stats.pathLengths);
            this.drawCommunityChart(stats.communities);
        }, 50);
    }
    
    calculateNetworkStats() {
        const n = this.nodes.length;
        const adjacency = this.buildAdjacencyMatrix();
        
        const degrees = this.nodes.map(n => n.connections);
        const avgDegree = degrees.reduce((a, b) => a + b, 0) / n;
        
        const degreeDistribution = {};
        degrees.forEach(d => {
            degreeDistribution[d] = (degreeDistribution[d] || 0) + 1;
        });
        
        const clusteringCoefficients = this.calculateClusteringCoefficients(adjacency);
        const avgClustering = clusteringCoefficients.reduce((a, b) => a + b, 0) / n;
        
        const pathLengths = this.calculateShortestPaths(adjacency);
        const avgPathLength = pathLengths.sum / pathLengths.count;
        const diameter = pathLengths.max;
        
        const communities = this.detectCommunities(adjacency);
        
        const density = (2 * this.links.length) / (n * (n - 1));
        
        return {
            nodeCount: n,
            linkCount: this.links.length,
            avgDegree: avgDegree.toFixed(2),
            maxDegree: Math.max(...degrees),
            minDegree: Math.min(...degrees),
            density: (density * 100).toFixed(2),
            avgClustering: avgClustering.toFixed(4),
            avgPathLength: avgPathLength.toFixed(2),
            diameter,
            degreeDistribution,
            clusteringCoefficients,
            pathLengths,
            communities
        };
    }
    
    buildAdjacencyMatrix() {
        const n = this.nodes.length;
        const adj = Array(n).fill(null).map(() => new Set());
        
        for (const link of this.links) {
            adj[link.source].add(link.target);
            adj[link.target].add(link.source);
        }
        
        return adj;
    }
    
    calculateClusteringCoefficients(adjacency) {
        const n = this.nodes.length;
        const coefficients = [];
        
        for (let i = 0; i < n; i++) {
            const neighbors = Array.from(adjacency[i]);
            const k = neighbors.length;
            
            if (k < 2) {
                coefficients.push(0);
                continue;
            }
            
            let edgesBetweenNeighbors = 0;
            for (let a = 0; a < k; a++) {
                for (let b = a + 1; b < k; b++) {
                    if (adjacency[neighbors[a]].has(neighbors[b])) {
                        edgesBetweenNeighbors++;
                    }
                }
            }
            
            const possible = k * (k - 1) / 2;
            coefficients.push(possible > 0 ? edgesBetweenNeighbors / possible : 0);
        }
        
        return coefficients;
    }
    
    calculateShortestPaths(adjacency) {
        const n = this.nodes.length;
        const distribution = {};
        let sum = 0;
        let count = 0;
        let max = 0;
        
        for (let start = 0; start < n; start++) {
            const distances = this.bfs(adjacency, start);
            
            for (let end = start + 1; end < n; end++) {
                if (distances[end] !== -1) {
                    const d = distances[end];
                    distribution[d] = (distribution[d] || 0) + 1;
                    sum += d;
                    count++;
                    max = Math.max(max, d);
                }
            }
        }
        
        return { distribution, sum, count, max };
    }
    
    bfs(adjacency, start) {
        const n = adjacency.length;
        const distances = Array(n).fill(-1);
        const queue = [start];
        distances[start] = 0;
        
        while (queue.length > 0) {
            const current = queue.shift();
            
            for (const neighbor of adjacency[current]) {
                if (distances[neighbor] === -1) {
                    distances[neighbor] = distances[current] + 1;
                    queue.push(neighbor);
                }
            }
        }
        
        return distances;
    }
    
    detectCommunities(adjacency) {
        const n = this.nodes.length;
        let communities = Array(n).fill(0).map((_, i) => i);
        let changed = true;
        
        while (changed) {
            changed = false;
            
            for (let i = 0; i < n; i++) {
                const neighborCommunities = {};
                
                for (const neighbor of adjacency[i]) {
                    const c = communities[neighbor];
                    neighborCommunities[c] = (neighborCommunities[c] || 0) + 1;
                }
                
                let maxCount = 0;
                let bestCommunity = communities[i];
                
                for (const [c, count] of Object.entries(neighborCommunities)) {
                    if (count > maxCount) {
                        maxCount = count;
                        bestCommunity = parseInt(c);
                    }
                }
                
                if (bestCommunity !== communities[i]) {
                    communities[i] = bestCommunity;
                    changed = true;
                }
            }
        }
        
        const communitySizes = {};
        communities.forEach(c => {
            communitySizes[c] = (communitySizes[c] || 0) + 1;
        });
        
        const uniqueCommunities = Object.keys(communitySizes).length;
        
        return { communities, sizes: communitySizes, count: uniqueCommunities };
    }
    
    displayBasicStats(stats) {
        const html = `
            <div class="stat-item"><span class="stat-label">节点总数</span><span class="stat-value">${stats.nodeCount}</span></div>
            <div class="stat-item"><span class="stat-label">连接总数</span><span class="stat-value">${stats.linkCount}</span></div>
            <div class="stat-item"><span class="stat-label">平均度</span><span class="stat-value">${stats.avgDegree}</span></div>
            <div class="stat-item"><span class="stat-label">最大/最小度</span><span class="stat-value">${stats.maxDegree} / ${stats.minDegree}</span></div>
            <div class="stat-item"><span class="stat-label">网络密度</span><span class="stat-value">${stats.density}%</span></div>
            <div class="stat-item"><span class="stat-label">平均聚类系数</span><span class="stat-value">${stats.avgClustering}</span></div>
            <div class="stat-item"><span class="stat-label">平均路径长度</span><span class="stat-value">${stats.avgPathLength}</span></div>
            <div class="stat-item"><span class="stat-label">网络直径</span><span class="stat-value">${stats.diameter}</span></div>
            <div class="stat-item"><span class="stat-label">社区数量</span><span class="stat-value">${stats.communities.count}</span></div>
        `;
        document.getElementById('basicStats').innerHTML = html;
    }
    
    drawDegreeChart(degreeDistribution) {
        const canvas = document.getElementById('degreeChart');
        const ctx = canvas.getContext('2d');
        const { width, height } = this.setupCanvas(canvas);
        this.clearCanvas(ctx, canvas, width, height);
        
        const degrees = Object.keys(degreeDistribution).map(Number).sort((a, b) => a - b);
        const maxCount = Math.max(...Object.values(degreeDistribution));
        
        const colors = ['#e91e63', '#9c27b0', '#2196f3', '#4caf50', '#ff9800'];
        const barWidth = Math.min(30, (width - 60) / degrees.length);
        
        degrees.forEach((degree, i) => {
            const barHeight = (degreeDistribution[degree] / maxCount) * (height - 50);
            const x = 40 + i * barWidth;
            const y = height - 30 - barHeight;
            
            ctx.fillStyle = colors[i % colors.length];
            ctx.fillRect(x, y, barWidth - 2, Math.max(1, barHeight));
            
            ctx.fillStyle = '#fff';
            ctx.font = '10px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(degree, x + barWidth / 2 - 1, height - 15);
        });
        
        ctx.fillStyle = '#aaa';
        ctx.font = '11px Arial';
        ctx.fillText('节点度', width / 2, height - 5);
    }
    
    drawClusteringChart(coefficients) {
        const canvas = document.getElementById('clusteringChart');
        const ctx = canvas.getContext('2d');
        const { width, height } = this.setupCanvas(canvas);
        this.clearCanvas(ctx, canvas, width, height);
        
        const bins = 10;
        const histogram = Array(bins).fill(0);
        coefficients.forEach(c => {
            const bin = Math.min(Math.floor(c * bins), bins - 1);
            histogram[bin]++;
        });
        
        const maxCount = Math.max(...histogram);
        const barWidth = (width - 60) / bins;
        const colors = ['#00bcd4'];
        
        histogram.forEach((count, i) => {
            const barHeight = (count / maxCount) * (height - 50);
            const x = 40 + i * barWidth;
            const y = height - 30 - barHeight;
            
            ctx.fillStyle = colors[0];
            ctx.globalAlpha = 0.7 + i * 0.03;
            ctx.fillRect(x, y, barWidth - 2, Math.max(1, barHeight));
            ctx.globalAlpha = 1;
            
            ctx.fillStyle = '#fff';
            ctx.font = '9px Arial';
            ctx.textAlign = 'center';
            ctx.fillText((i / bins).toFixed(1), x + barWidth / 2 - 1, height - 15);
        });
        
        ctx.fillStyle = '#aaa';
        ctx.font = '11px Arial';
        ctx.fillText('聚类系数', width / 2, height - 5);
    }
    
    drawPathChart(pathLengths) {
        const canvas = document.getElementById('pathChart');
        const ctx = canvas.getContext('2d');
        const { width, height } = this.setupCanvas(canvas);
        this.clearCanvas(ctx, canvas, width, height);
        
        const distribution = pathLengths.distribution;
        const lengths = Object.keys(distribution).map(Number).sort((a, b) => a - b);
        const maxCount = Math.max(...Object.values(distribution));
        
        const barWidth = Math.min(40, (width - 60) / lengths.length);
        
        lengths.forEach((length, i) => {
            const barHeight = (distribution[length] / maxCount) * (height - 50);
            const x = 40 + i * barWidth;
            const y = height - 30 - barHeight;
            
            const gradient = ctx.createLinearGradient(x, y, x, height - 30);
            gradient.addColorStop(0, '#9c27b0');
            gradient.addColorStop(1, '#e91e63');
            
            ctx.fillStyle = gradient;
            ctx.fillRect(x, y, barWidth - 2, Math.max(1, barHeight));
            
            ctx.fillStyle = '#fff';
            ctx.font = '10px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(length, x + barWidth / 2 - 1, height - 15);
        });
        
        ctx.fillStyle = '#aaa';
        ctx.font = '11px Arial';
        ctx.fillText('路径长度', width / 2, height - 5);
    }
    
    drawCommunityChart(communities) {
        const canvas = document.getElementById('communityChart');
        const ctx = canvas.getContext('2d');
        const { width, height } = this.setupCanvas(canvas);
        this.clearCanvas(ctx, canvas, width, height);
        
        const sizes = Object.values(communities.sizes).sort((a, b) => b - a).slice(0, 8);
        const total = this.nodes.length;
        const colors = ['#e91e63', '#9c27b0', '#2196f3', '#4caf50', '#ff9800', '#00bcd4', '#795548', '#607d8b'];
        
        const centerX = width / 2;
        const centerY = height / 2 - 5;
        const radius = Math.min(centerX, centerY) - 20;
        
        let startAngle = -Math.PI / 2;
        
        sizes.forEach((size, i) => {
            const sliceAngle = (size / total) * Math.PI * 2;
            
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
            ctx.closePath();
            
            ctx.fillStyle = colors[i % colors.length];
            ctx.fill();
            
            const midAngle = startAngle + sliceAngle / 2;
            const labelX = centerX + Math.cos(midAngle) * (radius * 0.7);
            const labelY = centerY + Math.sin(midAngle) * (radius * 0.7);
            
            ctx.fillStyle = '#fff';
            ctx.font = 'bold 10px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(size, labelX, labelY);
            
            startAngle += sliceAngle;
        });
        
        if (sizes.length < Object.keys(communities.sizes).length) {
            ctx.fillStyle = '#aaa';
            ctx.font = '10px Arial';
            ctx.fillText(`+${Object.keys(communities.sizes).length - sizes.length} 个`, centerX, height - 10);
        }
    }
    
    setupCanvas(canvas) {
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        const width = rect.width || 300;
        const height = rect.height || 200;
        
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        const ctx = canvas.getContext('2d');
        ctx.scale(dpr, dpr);
        canvas.style.width = width + 'px';
        canvas.style.height = height + 'px';
        
        return { width, height };
    }
    
    clearCanvas(ctx, canvas, width, height) {
        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = 'rgba(30, 30, 50, 0.95)';
        ctx.fillRect(0, 0, width, height);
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
