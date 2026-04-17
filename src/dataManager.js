/**
 * 数据导入导出管理器
 * 支持 JSON、CSV、GraphML 格式
 */
export class DataManager {
    constructor(networkGraph) {
        this.networkGraph = networkGraph;
    }

    /**
     * 从JSON导入网络数据
     * @param {string} jsonString - JSON字符串
     * @returns {Object} - 解析后的节点和连接数据
     */
    importFromJSON(jsonString) {
        try {
            const data = JSON.parse(jsonString);
            
            if (!data.nodes || !Array.isArray(data.nodes)) {
                throw new Error('JSON格式错误：缺少nodes数组');
            }
            if (!data.links || !Array.isArray(data.links)) {
                throw new Error('JSON格式错误：缺少links数组');
            }

            const nodes = data.nodes.map((node, index) => ({
                id: node.id !== undefined ? node.id : index,
                name: node.name || node.label || `Node ${index}`,
                group: node.group || node.category || 'default',
                connections: 0,
                x: node.x || (Math.random() - 0.5) * 100,
                y: node.y || (Math.random() - 0.5) * 100,
                z: node.z || (Math.random() - 0.5) * 100,
                vx: 0, vy: 0, vz: 0,
                ...node
            }));

            const nodeIdMap = new Map();
            nodes.forEach((node, index) => {
                nodeIdMap.set(node.id, index);
            });

            const links = data.links.map(link => {
                const sourceId = typeof link.source === 'object' ? link.source.id : link.source;
                const targetId = typeof link.target === 'object' ? link.target.id : link.target;
                
                const sourceIndex = nodeIdMap.get(sourceId);
                const targetIndex = nodeIdMap.get(targetId);
                
                if (sourceIndex === undefined || targetIndex === undefined) {
                    console.warn(`连接引用不存在的节点: ${sourceId} -> ${targetId}`);
                    return null;
                }
                
                return {
                    source: sourceIndex,
                    target: targetIndex,
                    weight: link.weight || link.value || 1
                };
            }).filter(link => link !== null);

            links.forEach(link => {
                nodes[link.source].connections++;
                nodes[link.target].connections++;
            });

            return { nodes, links };
        } catch (error) {
            throw new Error(`JSON解析失败: ${error.message}`);
        }
    }

    /**
     * 从CSV导入网络数据
     * @param {string} csvString - CSV字符串
     * @param {Object} options - 配置选项
     * @returns {Object} - 解析后的节点和连接数据
     */
    importFromCSV(csvString, options = {}) {
        const { 
            sourceColumn = 'source', 
            targetColumn = 'target',
            weightColumn = 'weight',
            delimiter = ','
        } = options;

        try {
            const lines = csvString.trim().split('\n');
            if (lines.length < 2) {
                throw new Error('CSV文件至少需要包含表头和一行数据');
            }

            const headers = this.parseCSVLine(lines[0], delimiter);
            const sourceIdx = headers.indexOf(sourceColumn);
            const targetIdx = headers.indexOf(targetColumn);
            const weightIdx = weightColumn ? headers.indexOf(weightColumn) : -1;

            if (sourceIdx === -1 || targetIdx === -1) {
                throw new Error(`CSV格式错误：未找到列 ${sourceColumn} 或 ${targetColumn}`);
            }

            const nodeNames = new Set();
            const edges = [];

            for (let i = 1; i < lines.length; i++) {
                const values = this.parseCSVLine(lines[i], delimiter);
                if (values.length >= Math.max(sourceIdx, targetIdx) + 1) {
                    const source = values[sourceIdx].trim();
                    const target = values[targetIdx].trim();
                    const weight = weightIdx !== -1 ? parseFloat(values[weightIdx]) || 1 : 1;
                    
                    if (source && target) {
                        nodeNames.add(source);
                        nodeNames.add(target);
                        edges.push({ source, target, weight });
                    }
                }
            }

            const nodes = Array.from(nodeNames).map((name, index) => ({
                id: index,
                name: name,
                group: 'default',
                connections: 0,
                x: (Math.random() - 0.5) * 100,
                y: (Math.random() - 0.5) * 100,
                z: (Math.random() - 0.5) * 100,
                vx: 0, vy: 0, vz: 0
            }));

            const nodeNameMap = new Map();
            nodes.forEach((node, index) => {
                nodeNameMap.set(node.name, index);
            });

            const links = edges.map(edge => {
                const sourceIndex = nodeNameMap.get(edge.source);
                const targetIndex = nodeNameMap.get(edge.target);
                
                return {
                    source: sourceIndex,
                    target: targetIndex,
                    weight: edge.weight
                };
            }).filter(link => link.source !== undefined && link.target !== undefined);

            links.forEach(link => {
                nodes[link.source].connections++;
                nodes[link.target].connections++;
            });

            return { nodes, links };
        } catch (error) {
            throw new Error(`CSV解析失败: ${error.message}`);
        }
    }

    /**
     * 解析CSV行（处理引号）
     */
    parseCSVLine(line, delimiter) {
        const result = [];
        let current = '';
        let inQuotes = false;
        
        for (let i = 0; i < line.length; i++) {
            const char = line[i];
            
            if (char === '"') {
                if (inQuotes && line[i + 1] === '"') {
                    current += '"';
                    i++;
                } else {
                    inQuotes = !inQuotes;
                }
            } else if (char === delimiter && !inQuotes) {
                result.push(current.trim());
                current = '';
            } else {
                current += char;
            }
        }
        
        result.push(current.trim());
        return result;
    }

    /**
     * 从GraphML导入网络数据
     * @param {string} graphmlString - GraphML XML字符串
     * @returns {Object} - 解析后的节点和连接数据
     */
    importFromGraphML(graphmlString) {
        try {
            const parser = new DOMParser();
            const xmlDoc = parser.parseFromString(graphmlString, 'text/xml');
            
            const parserError = xmlDoc.querySelector('parsererror');
            if (parserError) {
                throw new Error('XML解析错误');
            }

            const graphmlNodes = xmlDoc.querySelectorAll('node');
            const graphmlEdges = xmlDoc.querySelectorAll('edge');

            const nodes = Array.from(graphmlNodes).map((node, index) => {
                const id = node.getAttribute('id') || index;
                const dataElements = node.querySelectorAll('data');
                const nodeData = { id: index };
                
                dataElements.forEach(data => {
                    const key = data.getAttribute('key');
                    if (key) {
                        if (key.includes('label') || key === 'label') {
                            nodeData.name = data.textContent;
                        } else if (key.includes('group') || key === 'group') {
                            nodeData.group = data.textContent;
                        }
                    }
                });

                return {
                    id: index,
                    name: nodeData.name || id,
                    group: nodeData.group || 'default',
                    connections: 0,
                    x: (Math.random() - 0.5) * 100,
                    y: (Math.random() - 0.5) * 100,
                    z: (Math.random() - 0.5) * 100,
                    vx: 0, vy: 0, vz: 0
                };
            });

            const nodeIdMap = new Map();
            nodes.forEach((node, index) => {
                const originalId = graphmlNodes[index].getAttribute('id') || index;
                nodeIdMap.set(originalId, index);
            });

            const links = Array.from(graphmlEdges).map(edge => {
                const sourceId = edge.getAttribute('source');
                const targetId = edge.getAttribute('target');
                
                const sourceIndex = nodeIdMap.get(sourceId);
                const targetIndex = nodeIdMap.get(targetId);
                
                if (sourceIndex === undefined || targetIndex === undefined) {
                    console.warn(`边引用不存在的节点: ${sourceId} -> ${targetId}`);
                    return null;
                }

                const dataElements = edge.querySelectorAll('data');
                let weight = 1;
                dataElements.forEach(data => {
                    const key = data.getAttribute('key');
                    if (key && (key.includes('weight') || key === 'weight')) {
                        weight = parseFloat(data.textContent) || 1;
                    }
                });

                return {
                    source: sourceIndex,
                    target: targetIndex,
                    weight
                };
            }).filter(link => link !== null);

            links.forEach(link => {
                nodes[link.source].connections++;
                nodes[link.target].connections++;
            });

            return { nodes, links };
        } catch (error) {
            throw new Error(`GraphML解析失败: ${error.message}`);
        }
    }

    /**
     * 导出为JSON格式
     * @returns {string} - JSON字符串
     */
    exportToJSON() {
        const nodes = this.networkGraph.nodes.map(node => ({
            id: node.id,
            name: node.name,
            group: node.group,
            connections: node.connections,
            x: node.x,
            y: node.y,
            z: node.z
        }));

        const links = this.networkGraph.links.map(link => ({
            source: this.networkGraph.nodes[link.source].id,
            target: this.networkGraph.nodes[link.target].id
        }));

        return JSON.stringify({ nodes, links }, null, 2);
    }

    /**
     * 导出为CSV格式
     * @returns {string} - CSV字符串
     */
    exportToCSV() {
        let csv = 'source,target\n';
        
        this.networkGraph.links.forEach(link => {
            const sourceName = this.networkGraph.nodes[link.source].name;
            const targetName = this.networkGraph.nodes[link.target].name;
            csv += `"${sourceName}","${targetName}"\n`;
        });
        
        return csv;
    }

    /**
     * 导出为GraphML格式
     * @returns {string} - GraphML XML字符串
     */
    exportToGraphML() {
        let graphml = `<?xml version="1.0" encoding="UTF-8"?>
<graphml xmlns="http://graphml.graphdrawing.org/xmlns">
    <key id="label" for="node" attr.name="label" attr.type="string"/>
    <key id="group" for="node" attr.name="group" attr.type="string"/>
    <graph id="G" edgedefault="undirected">
`;

        this.networkGraph.nodes.forEach(node => {
            graphml += `        <node id="${node.id}">
            <data key="label">${this.escapeXml(node.name)}</data>
            <data key="group">${this.escapeXml(node.group)}</data>
        </node>
`;
        });

        this.networkGraph.links.forEach((link, index) => {
            const sourceId = this.networkGraph.nodes[link.source].id;
            const targetId = this.networkGraph.nodes[link.target].id;
            graphml += `        <edge id="e${index}" source="${sourceId}" target="${targetId}"/>
`;
        });

        graphml += `    </graph>
</graphml>`;

        return graphml;
    }

    /**
     * XML特殊字符转义
     */
    escapeXml(str) {
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&apos;');
    }

    /**
     * 下载文件
     * @param {string} content - 文件内容
     * @param {string} filename - 文件名
     * @param {string} mimeType - MIME类型
     */
    downloadFile(content, filename, mimeType) {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }
}
