/**
 * 网络分析面板
 * 用于展示统计分析结果的可视化图表
 */
export class AnalyticsPanel {
    constructor(networkGraph, analyzer) {
        this.networkGraph = networkGraph;
        this.analyzer = analyzer;
        this.panel = null;
        this.charts = {};
        this.isVisible = false;
        this.init();
    }

    init() {
        this.createPanel();
        this.createStyles();
    }

    createPanel() {
        // 创建遮罩层
        this.overlay = document.createElement('div');
        this.overlay.id = 'analytics-overlay';
        this.overlay.className = 'analytics-overlay';
        document.body.appendChild(this.overlay);

        this.panel = document.createElement('div');
        this.panel.id = 'analytics-panel';
        this.panel.className = 'analytics-panel';
        this.panel.style.display = 'none';

        this.panel.innerHTML = `
            <div class="analytics-header">
                <h3>网络统计分析</h3>
                <button class="close-btn" id="close-analytics">&times;</button>
            </div>
            <div class="analytics-content">
                <div class="stats-overview">
                    <div class="stat-card">
                        <span class="stat-value" id="stat-nodes">0</span>
                        <span class="stat-label">节点数</span>
                    </div>
                    <div class="stat-card">
                        <span class="stat-value" id="stat-edges">0</span>
                        <span class="stat-label">边数</span>
                    </div>
                    <div class="stat-card">
                        <span class="stat-value" id="stat-density">0</span>
                        <span class="stat-label">网络密度</span>
                    </div>
                    <div class="stat-card">
                        <span class="stat-value" id="stat-avg-degree">0</span>
                        <span class="stat-label">平均度</span>
                    </div>
                    <div class="stat-card">
                        <span class="stat-value" id="stat-clustering">0</span>
                        <span class="stat-label">聚类系数</span>
                    </div>
                    <div class="stat-card">
                        <span class="stat-value" id="stat-diameter">0</span>
                        <span class="stat-label">网络直径</span>
                    </div>
                    <div class="stat-card">
                        <span class="stat-value" id="stat-communities">0</span>
                        <span class="stat-label">社区数</span>
                    </div>
                    <div class="stat-card">
                        <span class="stat-value" id="stat-modularity">0</span>
                        <span class="stat-label">模块度</span>
                    </div>
                </div>
                
                <div class="charts-section">
                    <div class="chart-container">
                        <h4>度分布</h4>
                        <canvas id="degree-chart" width="350" height="200"></canvas>
                    </div>
                    
                    <div class="chart-container">
                        <h4>聚类系数分布</h4>
                        <canvas id="clustering-chart" width="350" height="200"></canvas>
                    </div>
                    
                    <div class="chart-container">
                        <h4>最短路径长度分布</h4>
                        <canvas id="path-chart" width="350" height="200"></canvas>
                    </div>
                    
                    <div class="chart-container">
                        <h4>社区大小分布</h4>
                        <canvas id="community-chart" width="350" height="200"></canvas>
                    </div>
                </div>

                <div class="centrality-section">
                    <h4>中心性分析</h4>
                    <div class="centrality-tables">
                        <div class="centrality-table">
                            <h5>度中心性 Top 10</h5>
                            <table id="degree-centrality-table">
                                <thead><tr><th>排名</th><th>节点</th><th>度</th></tr></thead>
                                <tbody></tbody>
                            </table>
                        </div>
                        <div class="centrality-table">
                            <h5>特征向量中心性 Top 10</h5>
                            <table id="eigenvector-centrality-table">
                                <thead><tr><th>排名</th><th>节点</th><th>中心性</th></tr></thead>
                                <tbody></tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(this.panel);

        document.getElementById('close-analytics').addEventListener('click', () => {
            this.hide();
        });

        // 点击遮罩层关闭面板
        if (this.overlay) {
            this.overlay.addEventListener('click', () => {
                this.hide();
            });
        }
    }

    createStyles() {
        if (document.getElementById('analytics-styles')) return;

        const style = document.createElement('style');
        style.id = 'analytics-styles';
        style.textContent = `
            .analytics-panel {
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                width: 90%;
                max-width: 1000px;
                max-height: 85vh;
                background: rgba(10, 10, 26, 0.98);
                border: 1px solid rgba(233, 30, 99, 0.5);
                border-radius: 12px;
                z-index: 10000;
                overflow: hidden;
                box-shadow: 0 20px 60px rgba(0, 0, 0, 0.8);
                display: none;
            }

            .analytics-overlay {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.5);
                z-index: 9999;
                display: none;
            }

            .analytics-overlay.active {
                display: block;
            }

            .analytics-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 15px 20px;
                background: linear-gradient(135deg, rgba(233, 30, 99, 0.3) 0%, rgba(156, 39, 176, 0.3) 100%);
                border-bottom: 1px solid rgba(233, 30, 99, 0.3);
            }

            .analytics-header h3 {
                margin: 0;
                color: #fff;
                font-size: 18px;
            }

            .close-btn {
                background: none;
                border: none;
                color: #fff;
                font-size: 24px;
                cursor: pointer;
                padding: 0;
                width: 30px;
                height: 30px;
                display: flex;
                align-items: center;
                justify-content: center;
                border-radius: 50%;
                transition: background 0.3s;
            }

            .close-btn:hover {
                background: rgba(255, 255, 255, 0.2);
            }

            .analytics-content {
                padding: 20px;
                overflow-y: auto;
                max-height: calc(85vh - 60px);
            }

            .stats-overview {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
                gap: 12px;
                margin-bottom: 25px;
            }

            .stat-card {
                background: rgba(255, 255, 255, 0.05);
                padding: 15px 10px;
                border-radius: 8px;
                text-align: center;
                border: 1px solid rgba(255, 255, 255, 0.1);
            }

            .stat-value {
                display: block;
                font-size: 24px;
                font-weight: bold;
                color: #e91e63;
                margin-bottom: 5px;
            }

            .stat-label {
                display: block;
                font-size: 11px;
                color: #aaa;
            }

            .charts-section {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(380px, 1fr));
                gap: 20px;
                margin-bottom: 25px;
            }

            .chart-container {
                background: rgba(255, 255, 255, 0.03);
                padding: 15px;
                border-radius: 8px;
                border: 1px solid rgba(255, 255, 255, 0.1);
            }

            .chart-container h4 {
                margin: 0 0 15px 0;
                color: #fff;
                font-size: 14px;
                font-weight: normal;
            }

            .chart-container canvas {
                width: 100%;
                height: auto;
            }

            .centrality-section {
                background: rgba(255, 255, 255, 0.03);
                padding: 15px;
                border-radius: 8px;
                border: 1px solid rgba(255, 255, 255, 0.1);
            }

            .centrality-section h4 {
                margin: 0 0 15px 0;
                color: #fff;
                font-size: 14px;
            }

            .centrality-tables {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
                gap: 20px;
            }

            .centrality-table h5 {
                margin: 0 0 10px 0;
                color: #ccc;
                font-size: 12px;
                font-weight: normal;
            }

            .centrality-table table {
                width: 100%;
                border-collapse: collapse;
                font-size: 12px;
            }

            .centrality-table th,
            .centrality-table td {
                padding: 8px 10px;
                text-align: left;
                border-bottom: 1px solid rgba(255, 255, 255, 0.1);
            }

            .centrality-table th {
                color: #e91e63;
                font-weight: normal;
            }

            .centrality-table td {
                color: #aaa;
            }

            .centrality-table tr:hover td {
                color: #fff;
                background: rgba(233, 30, 99, 0.1);
            }
        `;

        document.head.appendChild(style);
    }

    show() {
        console.log('show 方法被调用');
        this.isVisible = true;
        if (this.overlay) {
            this.overlay.classList.add('active');
            console.log('遮罩层已显示');
        }
        this.panel.style.display = 'block';
        this.panel.style.opacity = '1';
        this.panel.style.visibility = 'visible';
        console.log('面板已显示');
        this.updateAnalysis();
    }

    hide() {
        this.isVisible = false;
        if (this.overlay) {
            this.overlay.classList.remove('active');
        }
        this.panel.style.display = 'none';
        this.panel.style.opacity = '0';
        this.panel.style.visibility = 'hidden';
    }

    toggle() {
        console.log('toggle 被调用, 当前状态:', this.isVisible);
        if (this.isVisible) {
            this.hide();
        } else {
            this.show();
        }
    }

    updateAnalysis() {
        try {
            const results = this.analyzer.analyze();

            // 更新概览统计
            document.getElementById('stat-nodes').textContent = results.density.nodeCount;
            document.getElementById('stat-edges').textContent = results.density.edgeCount;
            document.getElementById('stat-density').textContent = results.density.density.toFixed(3);
            document.getElementById('stat-avg-degree').textContent = results.degreeDistribution.avgDegree;
            document.getElementById('stat-clustering').textContent = results.clusteringCoefficient.average.toFixed(3);
            document.getElementById('stat-diameter').textContent = results.shortestPaths.diameter;
            document.getElementById('stat-communities').textContent = results.communities.communityCount;
            document.getElementById('stat-modularity').textContent = results.communities.modularity.toFixed(3);

            // 绘制图表
            this.drawDegreeChart(results.degreeDistribution);
            this.drawClusteringChart(results.clusteringCoefficient);
            this.drawPathChart(results.shortestPaths);
            this.drawCommunityChart(results.communities);

            // 更新中心性表格
            this.updateCentralityTables(results.centrality);
        } catch (error) {
            console.error('分析计算错误:', error);
            alert('网络分析过程中出现错误: ' + error.message);
        }
    }

    drawDegreeChart(data) {
        const canvas = document.getElementById('degree-chart');
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;

        ctx.clearRect(0, 0, width, height);

        if (data.distribution.length === 0) return;

        const padding = 40;
        const chartWidth = width - padding * 2;
        const chartHeight = height - padding * 2;

        const maxCount = Math.max(...data.distribution.map(d => d.count));
        const maxDegree = Math.max(...data.distribution.map(d => d.degree));

        // 绘制坐标轴
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padding, padding);
        ctx.lineTo(padding, height - padding);
        ctx.lineTo(width - padding, height - padding);
        ctx.stroke();

        // 绘制柱状图
        const barWidth = chartWidth / (maxDegree + 1) * 0.8;
        const barSpacing = chartWidth / (maxDegree + 1) * 0.2;

        data.distribution.forEach(item => {
            const barHeight = (item.count / maxCount) * chartHeight;
            const x = padding + item.degree * (barWidth + barSpacing) + barSpacing / 2;
            const y = height - padding - barHeight;

            const gradient = ctx.createLinearGradient(0, y, 0, height - padding);
            gradient.addColorStop(0, '#e91e63');
            gradient.addColorStop(1, 'rgba(233, 30, 99, 0.3)');

            ctx.fillStyle = gradient;
            ctx.fillRect(x, y, barWidth, barHeight);
        });

        // 绘制标签
        ctx.fillStyle = '#aaa';
        ctx.font = '10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('度', width / 2, height - 10);

        ctx.save();
        ctx.translate(15, height / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText('节点数', 0, 0);
        ctx.restore();
    }

    drawClusteringChart(data) {
        const canvas = document.getElementById('clustering-chart');
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;

        ctx.clearRect(0, 0, width, height);

        const padding = 40;
        const chartWidth = width - padding * 2;
        const chartHeight = height - padding * 2;

        // 分桶统计
        const bins = 10;
        const binSize = 1 / bins;
        const histogram = new Array(bins).fill(0);

        data.coefficients.forEach(cc => {
            const binIndex = Math.min(Math.floor(cc / binSize), bins - 1);
            histogram[binIndex]++;
        });

        const maxCount = Math.max(...histogram);

        // 绘制坐标轴
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padding, padding);
        ctx.lineTo(padding, height - padding);
        ctx.lineTo(width - padding, height - padding);
        ctx.stroke();

        // 绘制柱状图
        const barWidth = chartWidth / bins * 0.8;
        const barSpacing = chartWidth / bins * 0.2;

        histogram.forEach((count, index) => {
            const barHeight = maxCount > 0 ? (count / maxCount) * chartHeight : 0;
            const x = padding + index * (barWidth + barSpacing) + barSpacing / 2;
            const y = height - padding - barHeight;

            const gradient = ctx.createLinearGradient(0, y, 0, height - padding);
            gradient.addColorStop(0, '#00bcd4');
            gradient.addColorStop(1, 'rgba(0, 188, 212, 0.3)');

            ctx.fillStyle = gradient;
            ctx.fillRect(x, y, barWidth, barHeight);
        });

        // 绘制标签
        ctx.fillStyle = '#aaa';
        ctx.font = '10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('聚类系数', width / 2, height - 10);

        ctx.save();
        ctx.translate(15, height / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText('节点数', 0, 0);
        ctx.restore();
    }

    drawPathChart(data) {
        const canvas = document.getElementById('path-chart');
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;

        ctx.clearRect(0, 0, width, height);

        if (!data.distanceDistribution || data.distanceDistribution.length === 0) return;

        const padding = 40;
        const chartWidth = width - padding * 2;
        const chartHeight = height - padding * 2;

        const maxCount = Math.max(...data.distanceDistribution.map(d => d.count));
        const maxDistance = Math.max(...data.distanceDistribution.map(d => d.distance));

        // 绘制坐标轴
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padding, padding);
        ctx.lineTo(padding, height - padding);
        ctx.lineTo(width - padding, height - padding);
        ctx.stroke();

        // 绘制折线图
        ctx.strokeStyle = '#9c27b0';
        ctx.lineWidth = 2;
        ctx.beginPath();

        data.distanceDistribution.forEach((item, index) => {
            const x = padding + (item.distance / maxDistance) * chartWidth;
            const y = height - padding - (item.count / maxCount) * chartHeight;

            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });

        ctx.stroke();

        // 绘制点
        data.distanceDistribution.forEach(item => {
            const x = padding + (item.distance / maxDistance) * chartWidth;
            const y = height - padding - (item.count / maxCount) * chartHeight;

            ctx.fillStyle = '#9c27b0';
            ctx.beginPath();
            ctx.arc(x, y, 4, 0, Math.PI * 2);
            ctx.fill();
        });

        // 绘制标签
        ctx.fillStyle = '#aaa';
        ctx.font = '10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('路径长度', width / 2, height - 10);

        ctx.save();
        ctx.translate(15, height / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText('路径数', 0, 0);
        ctx.restore();
    }

    drawCommunityChart(data) {
        const canvas = document.getElementById('community-chart');
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;

        ctx.clearRect(0, 0, width, height);

        if (!data.communities || data.communities.length === 0) return;

        const padding = 40;
        const chartWidth = width - padding * 2;
        const chartHeight = height - padding * 2;

        const sizes = data.communities.map(c => c.size);
        const maxSize = Math.max(...sizes);
        const communityCount = sizes.length;

        // 绘制坐标轴
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padding, padding);
        ctx.lineTo(padding, height - padding);
        ctx.lineTo(width - padding, height - padding);
        ctx.stroke();

        // 绘制柱状图
        const barWidth = chartWidth / communityCount * 0.8;
        const barSpacing = chartWidth / communityCount * 0.2;

        data.communities.forEach((community, index) => {
            const barHeight = (community.size / maxSize) * chartHeight;
            const x = padding + index * (barWidth + barSpacing) + barSpacing / 2;
            const y = height - padding - barHeight;

            const gradient = ctx.createLinearGradient(0, y, 0, height - padding);
            gradient.addColorStop(0, '#4caf50');
            gradient.addColorStop(1, 'rgba(76, 175, 80, 0.3)');

            ctx.fillStyle = gradient;
            ctx.fillRect(x, y, barWidth, barHeight);
        });

        // 绘制标签
        ctx.fillStyle = '#aaa';
        ctx.font = '10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('社区', width / 2, height - 10);

        ctx.save();
        ctx.translate(15, height / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText('社区大小', 0, 0);
        ctx.restore();
    }

    updateCentralityTables(centrality) {
        // 度中心性表格
        const degreeTable = document.querySelector('#degree-centrality-table tbody');
        degreeTable.innerHTML = centrality.degree.map((item, index) => `
            <tr>
                <td>${index + 1}</td>
                <td>${item.node}</td>
                <td>${item.value}</td>
            </tr>
        `).join('');

        // 特征向量中心性表格
        const eigenvectorTable = document.querySelector('#eigenvector-centrality-table tbody');
        eigenvectorTable.innerHTML = centrality.eigenvector.map((item, index) => `
            <tr>
                <td>${index + 1}</td>
                <td>${item.node}</td>
                <td>${item.value.toFixed(4)}</td>
            </tr>
        `).join('');
    }
}
