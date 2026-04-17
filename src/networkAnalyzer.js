/**
 * 网络图分析器
 * 提供节点度分布、聚类系数、最短路径、社区发现等分析功能
 */
export class NetworkAnalyzer {
    constructor(networkGraph) {
        this.networkGraph = networkGraph;
        this.adjacencyList = null;
        this.degreeCache = null;
    }

    /**
     * 构建邻接表
     */
    buildAdjacencyList() {
        const n = this.networkGraph.nodes.length;
        this.adjacencyList = Array.from({ length: n }, () => new Set());
        
        this.networkGraph.links.forEach(link => {
            this.adjacencyList[link.source].add(link.target);
            this.adjacencyList[link.target].add(link.source);
        });

        return this.adjacencyList;
    }

    /**
     * 获取节点的邻居
     */
    getNeighbors(nodeIndex) {
        if (!this.adjacencyList) {
            this.buildAdjacencyList();
        }
        return Array.from(this.adjacencyList[nodeIndex]);
    }

    /**
     * 计算度分布
     * @returns {Object} - 度分布统计信息
     */
    calculateDegreeDistribution() {
        const degrees = this.networkGraph.nodes.map(node => node.connections);
        const maxDegree = Math.max(...degrees);
        const minDegree = Math.min(...degrees);
        const avgDegree = degrees.reduce((a, b) => a + b, 0) / degrees.length;

        // 度分布直方图
        const distribution = {};
        degrees.forEach(degree => {
            distribution[degree] = (distribution[degree] || 0) + 1;
        });

        // 按度排序的分布数据
        const sortedDistribution = Object.entries(distribution)
            .map(([degree, count]) => ({ degree: parseInt(degree), count }))
            .sort((a, b) => a.degree - b.degree);

        return {
            degrees,
            maxDegree,
            minDegree,
            avgDegree: parseFloat(avgDegree.toFixed(2)),
            distribution: sortedDistribution,
            histogram: distribution
        };
    }

    /**
     * 计算聚类系数
     * @returns {Object} - 聚类系数统计信息
     */
    calculateClusteringCoefficient() {
        if (!this.adjacencyList) {
            this.buildAdjacencyList();
        }

        const clusteringCoeffs = [];
        
        this.networkGraph.nodes.forEach((node, i) => {
            const neighbors = Array.from(this.adjacencyList[i]);
            const k = neighbors.length;
            
            if (k < 2) {
                clusteringCoeffs.push(0);
                return;
            }

            let triangles = 0;
            for (let j = 0; j < k; j++) {
                for (let l = j + 1; l < k; l++) {
                    if (this.adjacencyList[neighbors[j]].has(neighbors[l])) {
                        triangles++;
                    }
                }
            }

            const possibleTriangles = k * (k - 1) / 2;
            const cc = triangles / possibleTriangles;
            clusteringCoeffs.push(cc);
        });

        const avgClustering = clusteringCoeffs.reduce((a, b) => a + b, 0) / clusteringCoeffs.length;
        
        return {
            coefficients: clusteringCoeffs,
            average: parseFloat(avgClustering.toFixed(4)),
            max: parseFloat(Math.max(...clusteringCoeffs).toFixed(4)),
            min: parseFloat(Math.min(...clusteringCoeffs).toFixed(4))
        };
    }

    /**
     * 计算网络直径和平均最短路径长度
     * @returns {Object} - 最短路径统计信息
     */
    calculateShortestPaths() {
        if (!this.adjacencyList) {
            this.buildAdjacencyList();
        }

        const n = this.networkGraph.nodes.length;
        const allDistances = [];
        let totalDistance = 0;
        let reachablePairs = 0;
        let diameter = 0;

        // 对每个节点执行BFS
        for (let start = 0; start < n; start++) {
            const distances = this.bfs(start);
            
            for (let end = start + 1; end < n; end++) {
                if (distances[end] !== Infinity) {
                    allDistances.push(distances[end]);
                    totalDistance += distances[end];
                    reachablePairs++;
                    diameter = Math.max(diameter, distances[end]);
                }
            }
        }

        const avgPathLength = reachablePairs > 0 ? totalDistance / reachablePairs : 0;

        return {
            diameter,
            averagePathLength: parseFloat(avgPathLength.toFixed(4)),
            totalPaths: allDistances.length,
            distanceDistribution: this.getDistanceDistribution(allDistances)
        };
    }

    /**
     * BFS计算从起点到所有其他节点的最短距离
     */
    bfs(startNode) {
        const n = this.networkGraph.nodes.length;
        const distances = Array(n).fill(Infinity);
        const queue = [startNode];
        distances[startNode] = 0;

        while (queue.length > 0) {
            const current = queue.shift();
            const currentDist = distances[current];

            for (const neighbor of this.adjacencyList[current]) {
                if (distances[neighbor] === Infinity) {
                    distances[neighbor] = currentDist + 1;
                    queue.push(neighbor);
                }
            }
        }

        return distances;
    }

    /**
     * 获取距离分布
     */
    getDistanceDistribution(distances) {
        const distribution = {};
        distances.forEach(dist => {
            distribution[dist] = (distribution[dist] || 0) + 1;
        });

        return Object.entries(distribution)
            .map(([distance, count]) => ({ distance: parseInt(distance), count }))
            .sort((a, b) => a.distance - b.distance);
    }

    /**
     * 社区发现 - 使用Louvain算法简化版
     * @returns {Object} - 社区划分结果
     */
    detectCommunities() {
        if (!this.adjacencyList) {
            this.buildAdjacencyList();
        }

        const n = this.networkGraph.nodes.length;
        
        // 初始化：每个节点是一个社区
        let communities = new Array(n).fill(0).map((_, i) => i);
        let communitySizes = new Array(n).fill(1);
        
        let improved = true;
        let iterations = 0;
        const maxIterations = 10;

        while (improved && iterations < maxIterations) {
            improved = false;
            iterations++;

            for (let node = 0; node < n; node++) {
                const currentCommunity = communities[node];
                const neighborCommunities = new Map();

                // 计算邻居社区
                for (const neighbor of this.adjacencyList[node]) {
                    const neighborCommunity = communities[neighbor];
                    neighborCommunities.set(
                        neighborCommunity, 
                        (neighborCommunities.get(neighborCommunity) || 0) + 1
                    );
                }

                // 找到最佳社区
                let bestCommunity = currentCommunity;
                let bestGain = 0;

                for (const [community, connections] of neighborCommunities) {
                    if (community !== currentCommunity) {
                        // 简化的模块度增益计算
                        const gain = connections - (communitySizes[community] * this.adjacencyList[node].size) / (2 * this.networkGraph.links.length);
                        
                        if (gain > bestGain) {
                            bestGain = gain;
                            bestCommunity = community;
                        }
                    }
                }

                // 移动节点到最佳社区
                if (bestCommunity !== currentCommunity) {
                    communitySizes[currentCommunity]--;
                    communitySizes[bestCommunity]++;
                    communities[node] = bestCommunity;
                    improved = true;
                }
            }
        }

        // 统计社区信息
        const communityStats = new Map();
        communities.forEach((communityId, nodeIndex) => {
            if (!communityStats.has(communityId)) {
                communityStats.set(communityId, {
                    id: communityId,
                    nodes: [],
                    size: 0
                });
            }
            const community = communityStats.get(communityId);
            community.nodes.push(nodeIndex);
            community.size++;
        });

        const communityList = Array.from(communityStats.values())
            .sort((a, b) => b.size - a.size);

        // 计算模块度
        const modularity = this.calculateModularity(communities);

        return {
            communities: communityList,
            communityCount: communityList.length,
            modularity: parseFloat(modularity.toFixed(4)),
            nodeCommunities: communities,
            largestCommunity: communityList[0]?.size || 0
        };
    }

    /**
     * 计算模块度
     */
    calculateModularity(communities) {
        const m = this.networkGraph.links.length;
        if (m === 0) return 0;

        let Q = 0;
        const n = this.networkGraph.nodes.length;

        for (let i = 0; i < n; i++) {
            for (let j = 0; j < n; j++) {
                if (communities[i] === communities[j]) {
                    const Aij = this.adjacencyList[i].has(j) ? 1 : 0;
                    const ki = this.adjacencyList[i].size;
                    const kj = this.adjacencyList[j].size;
                    Q += Aij - (ki * kj) / (2 * m);
                }
            }
        }

        return Q / (2 * m);
    }

    /**
     * 计算网络密度
     */
    calculateDensity() {
        const n = this.networkGraph.nodes.length;
        const m = this.networkGraph.links.length;
        const maxEdges = n * (n - 1) / 2;
        
        return {
            density: maxEdges > 0 ? parseFloat((m / maxEdges).toFixed(4)) : 0,
            nodeCount: n,
            edgeCount: m,
            maxPossibleEdges: maxEdges
        };
    }

    /**
     * 计算中心性指标
     */
    calculateCentrality() {
        if (!this.adjacencyList) {
            this.buildAdjacencyList();
        }

        // 度中心性
        const degreeCentrality = this.networkGraph.nodes.map(node => ({
            node: node.name,
            value: node.connections
        })).sort((a, b) => b.value - a.value);

        // 近似特征向量中心性（简化版）
        const eigenvectorCentrality = this.calculateEigenvectorCentrality();

        // 介数中心性（简化版，只计算部分节点）
        const betweennessCentrality = this.calculateBetweennessCentrality();

        return {
            degree: degreeCentrality.slice(0, 10),
            eigenvector: eigenvectorCentrality.slice(0, 10),
            betweenness: betweennessCentrality.slice(0, 10)
        };
    }

    /**
     * 计算特征向量中心性（简化版）
     */
    calculateEigenvectorCentrality() {
        const n = this.networkGraph.nodes.length;
        let centrality = new Array(n).fill(1);
        
        for (let iter = 0; iter < 10; iter++) {
            const newCentrality = new Array(n).fill(0);
            
            for (let i = 0; i < n; i++) {
                for (const neighbor of this.adjacencyList[i]) {
                    newCentrality[i] += centrality[neighbor];
                }
            }
            
            // 归一化
            const max = Math.max(...newCentrality);
            if (max > 0) {
                for (let i = 0; i < n; i++) {
                    centrality[i] = newCentrality[i] / max;
                }
            }
        }

        return centrality
            .map((value, index) => ({
                node: this.networkGraph.nodes[index].name,
                value: parseFloat(value.toFixed(4))
            }))
            .sort((a, b) => b.value - a.value);
    }

    /**
     * 计算介数中心性（简化版）
     */
    calculateBetweennessCentrality() {
        const n = this.networkGraph.nodes.length;
        const betweenness = new Array(n).fill(0);

        // 采样部分节点以提高性能
        const sampleSize = Math.min(n, 50);
        const sampleNodes = [];
        for (let i = 0; i < sampleSize; i++) {
            sampleNodes.push(Math.floor(Math.random() * n));
        }

        for (const s of sampleNodes) {
            const { distances, predecessors } = this.dijkstra(s);
            
            const dependency = new Array(n).fill(0);
            const nodes = distances
                .map((d, i) => ({ dist: d, index: i }))
                .filter(item => item.dist !== Infinity)
                .sort((a, b) => b.dist - a.dist);

            for (const { index: w } of nodes) {
                for (const v of predecessors[w]) {
                    dependency[v] += (1 + dependency[w]) / predecessors[w].length;
                }
                if (w !== s) {
                    betweenness[w] += dependency[w];
                }
            }
        }

        // 归一化
        const normalization = (n - 1) * (n - 2) / 2;
        const normalizedBetweenness = normalization > 0 
            ? betweenness.map(b => b / normalization)
            : betweenness;

        return normalizedBetweenness
            .map((value, index) => ({
                node: this.networkGraph.nodes[index].name,
                value: parseFloat(value.toFixed(4))
            }))
            .sort((a, b) => b.value - a.value);
    }

    /**
     * Dijkstra算法（用于介数中心性）
     */
    dijkstra(start) {
        const n = this.networkGraph.nodes.length;
        const distances = Array(n).fill(Infinity);
        const predecessors = Array.from({ length: n }, () => []);
        const visited = new Set();
        
        distances[start] = 0;
        
        while (visited.size < n) {
            let u = -1;
            let minDist = Infinity;
            
            for (let i = 0; i < n; i++) {
                if (!visited.has(i) && distances[i] < minDist) {
                    minDist = distances[i];
                    u = i;
                }
            }
            
            if (u === -1) break;
            
            visited.add(u);
            
            for (const v of this.adjacencyList[u]) {
                if (!visited.has(v)) {
                    const alt = distances[u] + 1;
                    if (alt < distances[v]) {
                        distances[v] = alt;
                        predecessors[v] = [u];
                    } else if (alt === distances[v]) {
                        predecessors[v].push(u);
                    }
                }
            }
        }
        
        return { distances, predecessors };
    }

    /**
     * 执行完整的网络分析
     * @returns {Object} - 所有分析结果
     */
    analyze() {
        this.buildAdjacencyList();

        return {
            degreeDistribution: this.calculateDegreeDistribution(),
            clusteringCoefficient: this.calculateClusteringCoefficient(),
            shortestPaths: this.calculateShortestPaths(),
            communities: this.detectCommunities(),
            density: this.calculateDensity(),
            centrality: this.calculateCentrality()
        };
    }
}
