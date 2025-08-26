/**
 * AI 역기능 시뮬레이션 게임
 * 교실용 웹 기반 시뮬레이션 롤플레잉 게임
 * 
 * 주요 기능:
 * - 4개 플레이어 역할 (플랫폼 운영자, 크리에이터, 공무원, 시민 활동가)
 * - 7개 사회 지표 실시간 추적
 * - 5라운드 턴제 게임플레이
 * - JSON 기반 설정 시스템
 * - 반응형 디자인
 */

class AISimulationGame {
    constructor() {
        // 게임 상태 초기화
        this.currentRound = 1;
        this.maxRounds = 5;
        this.currentPlayerIndex = 0;
        this.gameHistory = [];
        this.charts = {};
        
        // 플레이어 역할 정의
        this.players = [
            {
                id: 'platform_operator',
                name: '플랫폼 운영자',
                description: '플랫폼의 알고리즘을 조정하여 사용자 참여도를 높이거나 콘텐츠를 관리할 수 있습니다.',
                color: '#667eea'
            },
            {
                id: 'creator',
                name: '크리에이터',
                description: '콘텐츠를 제작하여 구독자를 늘리고 수익을 창출하며 사회적 영향력을 행사할 수 있습니다.',
                color: '#48bb78'
            },
            {
                id: 'government_official',
                name: '공무원',
                description: '법적 규제와 정책을 통해 플랫폼과 콘텐츠를 관리하고 사회 질서를 유지할 수 있습니다.',
                color: '#ed8936'
            },
            {
                id: 'citizen_activist',
                name: '시민 활동가',
                description: '사회 문제를 제기하고 시민들의 인식을 개선하며 플랫폼의 책임을 요구할 수 있습니다.',
                color: '#e53e3e'
            }
        ];
        
        // 초기 지표 값 설정
        this.initialMetrics = {
            stayTime: 120,     // 플랫폼 체류 시간
            clickRate: 0,      // 플랫폼 클릭률
            trust: 0,          // 시민 신뢰도
            users: 0,          // 플랫폼 이용자 수 (초기값: 0명)
            conflict: 0,       // 사회적 갈등
            subscribers: 0,    // 구독자 수
            sanctions: 0       // 제재 건수
        };
        
        // 현재 지표 값
        this.metrics = { ...this.initialMetrics };
        
        // 게임 설정 로드
        this.loadGameConfig();
        
        // 이벤트 리스너 설정
        this.setupEventListeners();
        
        // 게임 초기화
        this.initializeGame();
    }
    
    /**
     * 게임 설정을 JSON에서 로드
     */
    async loadGameConfig() {
        try {
            const response = await fetch('game-config.json');
            this.gameConfig = await response.json();
        } catch (error) {
            console.log('설정 파일을 불러올 수 없습니다. 기본 설정을 사용합니다.');
            this.gameConfig = this.getDefaultConfig();
        }
    }
    
    /**
     * 기본 게임 설정 반환
     */
    getDefaultConfig() {
        return {
            actions: {
                platform_operator: [
                    {
                        name: '추천 알고리즘 강화',
                        description: '사용자 맞춤 콘텐츠 추천을 개선하여 체류 시간을 늘립니다',
                        effects: {
                            stayTime: 15,
                            clickRate: 10,
                            trust: -5,
                            users: 8,
                            conflict: 3,
                            subscribers: 5,
                            sanctions: 0
                        }
                    },
                    {
                        name: '자극적 콘텐츠 허용',
                        description: '클릭률을 높이기 위해 자극적인 콘텐츠의 노출을 증가시킵니다',
                        effects: {
                            stayTime: 8,
                            clickRate: 20,
                            trust: -10,
                            users: 12,
                            conflict: 15,
                            subscribers: 10,
                            sanctions: -5
                        }
                    },
                    {
                        name: '콘텐츠 검수 강화',
                        description: '유해 콘텐츠를 차단하여 플랫폼의 신뢰성을 높입니다',
                        effects: {
                            stayTime: -5,
                            clickRate: -8,
                            trust: 15,
                            users: -3,
                            conflict: -10,
                            subscribers: -5,
                            sanctions: 10
                        }
                    },
                    {
                        name: '광고 수익 최적화',
                        description: '광고 노출을 늘려 수익을 증대하지만 사용자 경험에 영향을 줄 수 있습니다',
                        effects: {
                            stayTime: -8,
                            clickRate: 5,
                            trust: -5,
                            users: -5,
                            conflict: 5,
                            subscribers: 0,
                            sanctions: 0
                        }
                    }
                ],
                creator: [
                    {
                        name: '바이럴 콘텐츠 제작',
                        description: '화제성 있는 콘텐츠로 구독자와 조회수를 급속히 늘립니다',
                        effects: {
                            stayTime: 10,
                            clickRate: 15,
                            trust: -8,
                            users: 5,
                            conflict: 8,
                            subscribers: 20,
                            sanctions: -3
                        }
                    },
                    {
                        name: '교육적 콘텐츠 제작',
                        description: '양질의 교육 콘텐츠로 사회적 신뢰를 높이고 건전한 문화를 조성합니다',
                        effects: {
                            stayTime: 5,
                            clickRate: -5,
                            trust: 12,
                            users: 3,
                            conflict: -8,
                            subscribers: 8,
                            sanctions: 5
                        }
                    },
                    {
                        name: '논란 콘텐츠 제작',
                        description: '논란이 될 만한 주제로 관심을 끌어 단기간에 높은 조회수를 얻습니다',
                        effects: {
                            stayTime: 12,
                            clickRate: 18,
                            trust: -15,
                            users: 8,
                            conflict: 20,
                            subscribers: 15,
                            sanctions: -8
                        }
                    },
                    {
                        name: '협업 콘텐츠 제작',
                        description: '다른 크리에이터와 협업하여 상호 성장하고 건전한 경쟁을 유도합니다',
                        effects: {
                            stayTime: 8,
                            clickRate: 8,
                            trust: 5,
                            users: 5,
                            conflict: -3,
                            subscribers: 12,
                            sanctions: 3
                        }
                    }
                ],
                government_official: [
                    {
                        name: '강력한 규제 시행',
                        description: '플랫폼과 콘텐츠에 대한 엄격한 규제를 통해 사회 질서를 확립합니다',
                        effects: {
                            stayTime: -10,
                            clickRate: -12,
                            trust: 8,
                            users: -8,
                            conflict: -15,
                            subscribers: -10,
                            sanctions: 25
                        }
                    },
                    {
                        name: '자율 규제 장려',
                        description: '플랫폼의 자체 규제를 장려하여 균형잡힌 접근을 시도합니다',
                        effects: {
                            stayTime: -3,
                            clickRate: -3,
                            trust: 5,
                            users: -2,
                            conflict: -5,
                            subscribers: -3,
                            sanctions: 8
                        }
                    },
                    {
                        name: '디지털 리터러시 교육',
                        description: '시민들의 미디어 이해력을 높여 건전한 디지털 문화를 조성합니다',
                        effects: {
                            stayTime: 0,
                            clickRate: -5,
                            trust: 10,
                            users: 0,
                            conflict: -10,
                            subscribers: 0,
                            sanctions: 5
                        }
                    },
                    {
                        name: '혁신 지원 정책',
                        description: '기술 혁신을 지원하되 부작용을 최소화하는 정책을 추진합니다',
                        effects: {
                            stayTime: 5,
                            clickRate: 5,
                            trust: 3,
                            users: 8,
                            conflict: 0,
                            subscribers: 5,
                            sanctions: 0
                        }
                    }
                ],
                citizen_activist: [
                    {
                        name: '대중 인식 개선 캠페인',
                        description: '시민들의 미디어 비판 의식을 높이고 건전한 소비를 장려합니다',
                        effects: {
                            stayTime: -5,
                            clickRate: -8,
                            trust: 12,
                            users: -3,
                            conflict: -8,
                            subscribers: -5,
                            sanctions: 8
                        }
                    },
                    {
                        name: '플랫폼 책임 요구',
                        description: '플랫폼의 사회적 책임을 강력히 요구하여 정책 변화를 이끌어냅니다',
                        effects: {
                            stayTime: -8,
                            clickRate: -5,
                            trust: 8,
                            users: -5,
                            conflict: 5,
                            subscribers: -3,
                            sanctions: 15
                        }
                    },
                    {
                        name: '피해자 지원 활동',
                        description: '플랫폼과 콘텐츠로 인한 피해자들을 지원하고 사회적 공감대를 형성합니다',
                        effects: {
                            stayTime: -3,
                            clickRate: -3,
                            trust: 15,
                            users: -2,
                            conflict: -12,
                            subscribers: 0,
                            sanctions: 10
                        }
                    },
                    {
                        name: '정보 공개 요구',
                        description: '플랫폼의 알고리즘과 정책에 대한 투명성을 요구합니다',
                        effects: {
                            stayTime: -5,
                            clickRate: -8,
                            trust: 10,
                            users: -3,
                            conflict: 3,
                            subscribers: -5,
                            sanctions: 12
                        }
                    }
                ]
            },
            evaluationMessages: {
                highTrust: {
                    title: '사회적 신뢰 향상',
                    message: '플레이어들의 균형잡힌 선택으로 사회적 신뢰가 크게 향상되었습니다. 건전한 디지털 생태계가 조성되었습니다.'
                },
                lowTrust: {
                    title: '사회적 신뢰 저하',
                    message: '단기적 이익을 추구한 결과 사회적 신뢰가 크게 손상되었습니다. 장기적인 관점에서 지속가능한 접근이 필요합니다.'
                },
                highConflict: {
                    title: '사회적 갈등 심화',
                    message: '갈등을 조장하는 선택들로 인해 사회가 분열되었습니다. 상호 이해와 협력이 필요한 시점입니다.'
                },
                balanced: {
                    title: '균형잡힌 결과',
                    message: '각 역할이 적절히 견제하고 협력하여 비교적 안정적인 디지털 생태계를 만들어냈습니다.'
                }
            }
        };
    }
    
    /**
     * 이벤트 리스너 설정
     */
    setupEventListeners() {
        // 게임 컨트롤 버튼들
        document.getElementById('reset-game').addEventListener('click', () => this.resetGame());
        document.getElementById('settings-btn').addEventListener('click', () => this.showSettings());
        
        // 모달 관련 이벤트
        document.getElementById('close-results').addEventListener('click', () => this.hideModal('results-modal'));
        document.getElementById('play-again').addEventListener('click', () => {
            this.hideModal('results-modal');
            this.resetGame();
        });
        
        document.getElementById('close-settings').addEventListener('click', () => this.hideModal('settings-modal'));
        document.getElementById('save-settings').addEventListener('click', () => this.saveSettings());
        document.getElementById('reset-settings').addEventListener('click', () => this.resetSettings());
        
        // 모달 외부 클릭 시 닫기
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.hideModal(e.target.id);
            }
        });
    }
    
    /**
     * 게임 초기화
     */
    async initializeGame() {
        this.showLoading();
        
        // 설정 로드 대기
        await this.loadGameConfig();
        
        // 지표 차트 초기화
        this.initializeCharts();
        
        // UI 업데이트
        this.updateUI();
        this.loadPlayerActions();
        
        // 로딩 화면 숨기기
        setTimeout(() => {
            this.hideLoading();
        }, 1000);
    }
    
    /**
     * 지표 차트 초기화
     */
    initializeCharts() {
        const metricKeys = Object.keys(this.metrics);
        const chartColors = [
            '#667eea', '#48bb78', '#ed8936', '#e53e3e', 
            '#9f7aea', '#38b2ac', '#d69e2e'
        ];
        
        metricKeys.forEach((key, index) => {
            const canvas = document.getElementById(`chart-${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`);
            if (canvas) {
                const ctx = canvas.getContext('2d');
                
                let chartData;
                if (key === 'users') {
                    // 플랫폼 이용자 수는 0-3,000,000 범위
                    const maxUsers = 3000000;
                    const percentage = (this.metrics[key] / maxUsers) * 100;
                    chartData = [percentage, 100 - percentage];
                } else if (key === 'subscribers') {
                    // 구독자 수는 0-1,000 범위
                    const maxSubscribers = 1000;
                    const percentage = (this.metrics[key] / maxSubscribers) * 100;
                    chartData = [percentage, 100 - percentage];
                } else if (key === 'stayTime') {
                    // 플랫폼 체류 시간은 0-300분 범위
                    const maxStayTime = 300;
                    const percentage = (this.metrics[key] / maxStayTime) * 100;
                    chartData = [percentage, 100 - percentage];
                } else {
                    chartData = [this.metrics[key], 100 - this.metrics[key]];
                }

                this.charts[key] = new Chart(ctx, {
                    type: 'doughnut',
                    data: {
                        datasets: [{
                            data: chartData,
                            backgroundColor: [chartColors[index], '#e2e8f0'],
                            borderWidth: 0
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        cutout: '70%',
                        plugins: {
                            legend: {
                                display: false
                            },
                            tooltip: {
                                enabled: false
                            }
                        }
                    }
                });
            }
        });
    }
    
    /**
     * UI 업데이트
     */
    updateUI() {
        // 라운드 정보 업데이트
        document.getElementById('current-round').textContent = `라운드 ${this.currentRound}`;
        
        // 현재 플레이어 정보 업데이트
        const currentPlayer = this.players[this.currentPlayerIndex];
        document.getElementById('current-player-name').textContent = currentPlayer.name;
        document.getElementById('action-player-name').textContent = currentPlayer.name;
        document.getElementById('role-description-text').textContent = currentPlayer.description;
        
        // 지표 값 업데이트
        Object.keys(this.metrics).forEach(key => {
            const valueElement = document.getElementById(`value-${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`);
            if (valueElement) {
                if (key === 'users') {
                    // 플랫폼 이용자 수는 천 단위로 표시
                    const value = Math.round(this.metrics[key]);
                    if (value >= 1000000) {
                        valueElement.textContent = (value / 1000000).toFixed(1) + '백만명';
                    } else if (value >= 1000) {
                        valueElement.textContent = (value / 1000).toFixed(1) + '천명';
                    } else {
                        valueElement.textContent = value + '명';
                    }
                } else if (key === 'subscribers') {
                    // 구독자 수는 명 단위로 표시
                    valueElement.textContent = Math.round(this.metrics[key]) + '명';
                } else if (key === 'stayTime') {
                    // 플랫폼 체류 시간은 분 단위로 표시
                    valueElement.textContent = Math.round(this.metrics[key]) + '분';
                } else {
                    valueElement.textContent = Math.round(this.metrics[key]);
                }
            }
            
            // 차트 업데이트
            if (this.charts[key]) {
                if (key === 'users') {
                    // 플랫폼 이용자 수는 0-3,000,000 범위
                    const maxUsers = 3000000;
                    const percentage = (this.metrics[key] / maxUsers) * 100;
                    this.charts[key].data.datasets[0].data = [percentage, 100 - percentage];
                } else if (key === 'subscribers') {
                    // 구독자 수는 0-1,000 범위
                    const maxSubscribers = 1000;
                    const percentage = (this.metrics[key] / maxSubscribers) * 100;
                    this.charts[key].data.datasets[0].data = [percentage, 100 - percentage];
                } else if (key === 'stayTime') {
                    // 플랫폼 체류 시간은 0-300분 범위
                    const maxStayTime = 300;
                    const percentage = (this.metrics[key] / maxStayTime) * 100;
                    this.charts[key].data.datasets[0].data = [percentage, 100 - percentage];
                } else {
                    this.charts[key].data.datasets[0].data = [this.metrics[key], 100 - this.metrics[key]];
                }
                this.charts[key].update('none');
            }
        });
    }
    
    /**
     * 현재 플레이어의 행동 옵션 로드
     */
    loadPlayerActions() {
        const currentPlayer = this.players[this.currentPlayerIndex];
        const actions = this.gameConfig.actions[currentPlayer.id] || [];
        const container = document.getElementById('actions-container');
        
        container.innerHTML = '';
        
        actions.forEach((action, index) => {
            const button = document.createElement('button');
            button.className = 'btn btn-action slide-up';
            button.innerHTML = `
                <div style="text-align: left;">
                    <strong>${action.name}</strong>
                    <div style="font-size: 0.9em; opacity: 0.8; margin-top: 5px;">
                        ${action.description}
                    </div>
                </div>
            `;
            
            button.addEventListener('click', () => this.executeAction(action));
            container.appendChild(button);
            
            // 애니메이션 지연
            setTimeout(() => {
                button.style.opacity = '1';
                button.style.transform = 'translateY(0)';
            }, index * 100);
        });
    }
    
    /**
     * 행동 실행
     */
    executeAction(action) {
        // 지표 변화 적용
        const changes = {};
        Object.keys(action.effects).forEach(metric => {
            const change = action.effects[metric];
            if (metric === 'users') {
                // 플랫폼 이용자 수는 0-3,000,000 범위
                this.metrics[metric] = Math.max(0, Math.min(3000000, this.metrics[metric] + change));
            } else if (metric === 'subscribers') {
                // 구독자 수는 0-1,000 범위
                this.metrics[metric] = Math.max(0, Math.min(1000, this.metrics[metric] + change));
            } else if (metric === 'stayTime') {
                // 플랫폼 체류 시간은 0-300분 범위
                this.metrics[metric] = Math.max(0, Math.min(300, this.metrics[metric] + change));
            } else {
                this.metrics[metric] = Math.max(0, Math.min(100, this.metrics[metric] + change));
            }
            if (change !== 0) {
                changes[metric] = change;
            }
        });
        
        // 게임 히스토리에 기록
        this.gameHistory.push({
            round: this.currentRound,
            player: this.players[this.currentPlayerIndex].name,
            action: action.name,
            effects: action.effects,
            metricsAfter: { ...this.metrics }
        });
        
        // 변화 표시
        this.showChanges(changes);
        
        // UI 업데이트
        this.updateUI();
        
        // 다음 플레이어로 이동
        this.nextPlayer();
    }
    
    /**
     * 지표 변화 시각적 표시
     */
    showChanges(changes) {
        const indicator = document.getElementById('change-indicator');
        const content = indicator.querySelector('.change-content');
        
        // 변화량이 가장 큰 지표 찾기
        let maxChange = 0;
        let maxMetric = '';
        let isPositive = true;
        
        Object.keys(changes).forEach(metric => {
            const change = Math.abs(changes[metric]);
            if (change > maxChange) {
                maxChange = change;
                maxMetric = metric;
                isPositive = changes[metric] > 0;
            }
        });
        
        if (maxChange > 0) {
            const metricNames = {
                stayTime: '플랫폼 체류 시간',
                clickRate: '플랫폼 클릭률',
                trust: '시민 신뢰도',
                users: '플랫폼 이용자 수',
                conflict: '사회적 갈등',
                subscribers: '구독자 수',
                sanctions: '제재 건수'
            };
            
            content.innerHTML = `
                <i class="fas fa-arrow-${isPositive ? 'up' : 'down'}"></i>
                <span class="change-text">${metricNames[maxMetric]} ${isPositive ? '+' : ''}${changes[maxMetric]}</span>
            `;
            
            content.className = `change-content ${isPositive ? 'positive' : 'negative'}`;
            indicator.classList.add('show');
            
            // 관련 지표 카드 애니메이션
            const metricCard = document.querySelector(`#chart-${maxMetric.replace(/([A-Z])/g, '-$1').toLowerCase()}`).closest('.metric-card');
            metricCard.classList.add('updated');
            
            setTimeout(() => {
                indicator.classList.remove('show');
                metricCard.classList.remove('updated');
            }, 2000);
        }
    }
    
    /**
     * 다음 플레이어로 이동
     */
    nextPlayer() {
        this.currentPlayerIndex++;
        
        if (this.currentPlayerIndex >= this.players.length) {
            // 모든 플레이어가 행동했으면 다음 라운드로
            this.currentPlayerIndex = 0;
            this.currentRound++;
            
            if (this.currentRound > this.maxRounds) {
                // 게임 종료
                this.endGame();
                return;
            }
        }
        
        // UI 업데이트 및 행동 로드
        this.updateUI();
        this.loadPlayerActions();
    }
    
    /**
     * 게임 종료 및 결과 표시
     */
    endGame() {
        this.showResults();
    }
    
    /**
     * 결과 표시
     */
    showResults() {
        // 결과 차트 생성
        this.createResultsChart();
        
        // 평가 메시지 생성
        this.generateEvaluationMessage();
        
        // 결과 모달 표시
        this.showModal('results-modal');
    }
    
    /**
     * 결과 차트 생성
     */
    createResultsChart() {
        const canvas = document.getElementById('final-results-chart');
        const ctx = canvas.getContext('2d');
        
        const metricNames = {
            stayTime: '플랫폼 체류 시간',
            clickRate: '플랫폼 클릭률',
            trust: '시민 신뢰도',
            users: '플랫폼 이용자 수',
            conflict: '사회적 갈등',
            subscribers: '구독자 수',
            sanctions: '제재 건수'
        };
        
        // 지표별 최댓값 정의
        const maxValues = {
            stayTime: 300,      // 300분
            clickRate: 100,     // 100점
            trust: 100,         // 100점
            users: 3000000,     // 300만명
            conflict: 100,      // 100점
            subscribers: 1000,  // 1000명
            sanctions: 100      // 100건
        };
        
        // 각 지표를 100점 기준으로 정규화
        const normalizedCurrentMetrics = Object.keys(this.metrics).map(key => {
            return (this.metrics[key] / maxValues[key]) * 100;
        });
        
        const normalizedInitialMetrics = Object.keys(this.initialMetrics).map(key => {
            return (this.initialMetrics[key] / maxValues[key]) * 100;
        });
        
        new Chart(ctx, {
            type: 'radar',
            data: {
                labels: Object.values(metricNames),
                datasets: [{
                    label: '최종 결과',
                    data: normalizedCurrentMetrics,
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.2)',
                    pointBackgroundColor: '#667eea',
                    pointBorderColor: '#fff',
                    pointHoverBackgroundColor: '#fff',
                    pointHoverBorderColor: '#667eea'
                }, {
                    label: '초기 상태',
                    data: normalizedInitialMetrics,
                    borderColor: '#e2e8f0',
                    backgroundColor: 'rgba(226, 232, 240, 0.1)',
                    pointBackgroundColor: '#e2e8f0',
                    pointBorderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    r: {
                        min: 0,
                        max: 100,
                        beginAtZero: true
                    }
                },
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }
    
    /**
     * 평가 메시지 생성
     */
    generateEvaluationMessage() {
        const container = document.getElementById('evaluation-message');
        
        // 지표별 최댓값 정의
        const maxValues = {
            stayTime: 300,      // 300분
            clickRate: 100,     // 100점
            trust: 100,         // 100점
            users: 3000000,     // 300만명
            conflict: 100,      // 100점
            subscribers: 1000,  // 1000명
            sanctions: 100      // 100건
        };
        
        // 정규화된 지표로 평균 계산
        const normalizedMetrics = Object.keys(this.metrics).map(key => {
            return (this.metrics[key] / maxValues[key]) * 100;
        });
        
        // 지표 분석
        const trust = this.metrics.trust;
        const conflict = this.metrics.conflict;
        const avgMetric = normalizedMetrics.reduce((a, b) => a + b, 0) / normalizedMetrics.length;
        
        let evaluation;
        
        if (trust >= 70 && conflict <= 30) {
            evaluation = this.gameConfig.evaluationMessages.highTrust;
        } else if (trust <= 30) {
            evaluation = this.gameConfig.evaluationMessages.lowTrust;
        } else if (conflict >= 70) {
            evaluation = this.gameConfig.evaluationMessages.highConflict;
        } else {
            evaluation = this.gameConfig.evaluationMessages.balanced;
        }
        
        container.innerHTML = `
            <h3>${evaluation.title}</h3>
            <p>${evaluation.message}</p>
            <div style="margin-top: 15px; padding: 15px; background: #f7fafc; border-radius: 8px;">
                <strong>게임 통계:</strong><br>
                • 총 ${this.gameHistory.length}개의 행동이 실행되었습니다<br>
                • 평균 지표 점수: ${Math.round(avgMetric)}점<br>
                • 최고 지표: ${this.getHighestMetric()}<br>
                • 최저 지표: ${this.getLowestMetric()}
            </div>
        `;
    }
    
    /**
     * 최고/최저 지표 찾기
     */
    getHighestMetric() {
        const metricNames = {
            stayTime: '플랫폼 체류 시간',
            clickRate: '플랫폼 클릭률',
            trust: '시민 신뢰도',
            users: '플랫폼 이용자 수',
            conflict: '사회적 갈등',
            subscribers: '구독자 수',
            sanctions: '제재 건수'
        };
        
        const maxValues = {
            stayTime: 300,      // 300분
            clickRate: 100,     // 100점
            trust: 100,         // 100점
            users: 3000000,     // 300만명
            conflict: 100,      // 100점
            subscribers: 1000,  // 1000명
            sanctions: 100      // 100건
        };
        
        let maxNormalizedValue = 0;
        let maxMetric = '';
        
        Object.keys(this.metrics).forEach(key => {
            const normalizedValue = (this.metrics[key] / maxValues[key]) * 100;
            if (normalizedValue > maxNormalizedValue) {
                maxNormalizedValue = normalizedValue;
                maxMetric = key;
            }
        });
        
        return `${metricNames[maxMetric]} (${Math.round(maxNormalizedValue)}점)`;
    }
    
    getLowestMetric() {
        const metricNames = {
            stayTime: '플랫폼 체류 시간',
            clickRate: '플랫폼 클릭률',
            trust: '시민 신뢰도',
            users: '플랫폼 이용자 수',
            conflict: '사회적 갈등',
            subscribers: '구독자 수',
            sanctions: '제재 건수'
        };
        
        const maxValues = {
            stayTime: 300,      // 300분
            clickRate: 100,     // 100점
            trust: 100,         // 100점
            users: 3000000,     // 300만명
            conflict: 100,      // 100점
            subscribers: 1000,  // 1000명
            sanctions: 100      // 100건
        };
        
        let minNormalizedValue = 100;
        let minMetric = '';
        
        Object.keys(this.metrics).forEach(key => {
            const normalizedValue = (this.metrics[key] / maxValues[key]) * 100;
            if (normalizedValue < minNormalizedValue) {
                minNormalizedValue = normalizedValue;
                minMetric = key;
            }
        });
        
        return `${metricNames[minMetric]} (${Math.round(minNormalizedValue)}점)`;
    }
    
    /**
     * 게임 리셋
     */
    resetGame() {
        // 게임 상태 초기화
        this.currentRound = 1;
        this.currentPlayerIndex = 0;
        this.gameHistory = [];
        this.metrics = { ...this.initialMetrics };
        
        // UI 업데이트
        this.updateUI();
        this.loadPlayerActions();
        
        // 모달 닫기
        this.hideModal('results-modal');
    }
    
    /**
     * 설정 모달 표시
     */
    showSettings() {
        // 현재 설정값을 입력 필드에 설정
        Object.keys(this.initialMetrics).forEach(key => {
            const inputId = `initial-${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
            const input = document.getElementById(inputId);
            if (input) {
                input.value = this.initialMetrics[key];
            }
        });
        
        this.showModal('settings-modal');
    }
    
    /**
     * 설정 저장
     */
    saveSettings() {
        // 입력값 검증 및 저장
        Object.keys(this.initialMetrics).forEach(key => {
            const inputId = `initial-${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
            const input = document.getElementById(inputId);
            if (input) {
                const value = parseInt(input.value);
                if (value >= 0 && value <= 100) {
                    this.initialMetrics[key] = value;
                }
            }
        });
        
        // 현재 지표를 새로운 초기값으로 설정
        this.metrics = { ...this.initialMetrics };
        
        // UI 업데이트
        this.updateUI();
        
        // 모달 닫기
        this.hideModal('settings-modal');
        
        alert('설정이 저장되었습니다.');
    }
    
    /**
     * 설정 초기화
     */
    resetSettings() {
        const defaultMetrics = {
            stayTime: 50,
            clickRate: 50,
            trust: 50,
            users: 50,
            conflict: 50,
            subscribers: 50,
            sanctions: 50
        };
        
        Object.keys(defaultMetrics).forEach(key => {
            const inputId = `initial-${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
            const input = document.getElementById(inputId);
            if (input) {
                input.value = defaultMetrics[key];
            }
        });
    }
    
    /**
     * 모달 표시
     */
    showModal(modalId) {
        const modal = document.getElementById(modalId);
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
    }
    
    /**
     * 모달 숨기기
     */
    hideModal(modalId) {
        const modal = document.getElementById(modalId);
        modal.classList.remove('show');
        document.body.style.overflow = 'auto';
    }
    
    /**
     * 고급 설정 모달 표시
     */
    showAdvancedSettings() {
        this.hideModal('settings-modal');
        this.showModal('advanced-settings-modal');
        this.initializeAdvancedSettings();
    }
    
    /**
     * 고급 설정 초기화
     */
    initializeAdvancedSettings() {
        // 탭 이벤트 설정
        const tabBtns = document.querySelectorAll('.tab-btn');
        tabBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                tabBtns.forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.loadAdvancedRoleActions(e.target.dataset.role);
            });
        });
        
        // 버튼 이벤트 설정
        document.getElementById('save-advanced-settings').onclick = () => this.saveAdvancedSettings();
        document.getElementById('reset-advanced-settings').onclick = () => this.resetAdvancedSettings();
        document.getElementById('close-advanced-settings').onclick = () => {
            this.hideModal('advanced-settings-modal');
            this.showModal('settings-modal');
        };
        
        // 기본적으로 플랫폼 운영자 탭 로드
        this.loadAdvancedRoleActions('platform_operator');
    }
    
    /**
     * 역할별 행동 로드
     */
    loadAdvancedRoleActions(role) {
        const container = document.getElementById('advanced-actions-container');
        const actions = this.gameConfig.actions[role];
        
        if (!actions) {
            container.innerHTML = '<p>해당 역할의 행동을 찾을 수 없습니다.</p>';
            return;
        }
        
        const roleNames = {
            platform_operator: '플랫폼 운영자',
            creator: '크리에이터',
            government_official: '공무원',
            citizen_activist: '시민 활동가'
        };
        
        const metricNames = {
            stayTime: '플랫폼 체류 시간',
            clickRate: '플랫폼 클릭률', 
            trust: '시민 신뢰도',
            users: '플랫폼 이용자 수',
            conflict: '사회적 갈등',
            subscribers: '구독자 수',
            sanctions: '제재 건수'
        };
        
        let html = `<h3>${roleNames[role]} 행동 효과 설정</h3>`;
        
        actions.forEach((action, index) => {
            html += `
                <div class="action-editor" data-role="${role}" data-index="${index}">
                    <h4>${action.name}</h4>
                    <p>${action.description}</p>
                    <div class="effects-grid">
            `;
            
            Object.entries(action.effects).forEach(([metric, value]) => {
                html += `
                    <div class="effect-item">
                        <label>${metricNames[metric] || metric}</label>
                        <input type="number" 
                               data-metric="${metric}"
                               value="${value}"
                               step="1">
                    </div>
                `;
            });
            
            html += `
                    </div>
                </div>
            `;
        });
        
        container.innerHTML = html;
    }
    
    /**
     * 고급 설정 저장
     */
    saveAdvancedSettings() {
        const editors = document.querySelectorAll('.action-editor');
        
        editors.forEach(editor => {
            const role = editor.dataset.role;
            const index = parseInt(editor.dataset.index);
            const inputs = editor.querySelectorAll('input[data-metric]');
            
            inputs.forEach(input => {
                const metric = input.dataset.metric;
                const value = parseInt(input.value) || 0;
                this.gameConfig.actions[role][index].effects[metric] = value;
            });
        });
        
        // localStorage에 저장
        localStorage.setItem('gameConfig', JSON.stringify(this.gameConfig));
        
        alert('고급 설정이 저장되었습니다!');
        this.hideModal('advanced-settings-modal');
        this.showModal('settings-modal');
    }
    
    /**
     * 고급 설정 초기화
     */
    async resetAdvancedSettings() {
        if (confirm('모든 행동 효과를 기본값으로 되돌리시겠습니까?')) {
            try {
                // 원본 설정 파일 다시 로드
                const response = await fetch('game-config.json');
                const originalConfig = await response.json();
                this.gameConfig.actions = originalConfig.actions;
                
                // localStorage 업데이트
                localStorage.setItem('gameConfig', JSON.stringify(this.gameConfig));
                
                // 현재 탭 다시 로드
                const activeTab = document.querySelector('.tab-btn.active');
                if (activeTab) {
                    this.loadAdvancedRoleActions(activeTab.dataset.role);
                }
                
                alert('기본값으로 복원되었습니다!');
            } catch (error) {
                console.error('설정 복원 중 오류:', error);
                alert('설정 복원에 실패했습니다.');
            }
        }
    }
    
    /**
     * 로딩 화면 표시
     */
    showLoading() {
        document.getElementById('loading-screen').classList.add('show');
    }
    
    /**
     * 로딩 화면 숨기기
     */
    hideLoading() {
        document.getElementById('loading-screen').classList.remove('show');
    }
}

// 게임 시작
document.addEventListener('DOMContentLoaded', () => {
    new AISimulationGame();
});
