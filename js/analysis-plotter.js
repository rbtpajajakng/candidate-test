'use strict';

const CHART_LABLES = {
    deflection_plot: {
        chartTitle: 'Deflection Plot',
        xAxisLabel: 'Span (M)',
        yAxisLabel: 'Bending Moment (kNm)',
    },
    shear_force_plot: {
        chartTitle: 'Shear Force Plot',
        xAxisLabel: 'Span (M)',
        yAxisLabel: 'Shear Force (kN)',
    },
    bending_moment_plot: {
        chartTitle: 'Bending Moment Plot',
        xAxisLabel: 'Span (M)',
        yAxisLabel: 'Deflection (mm)',
    },
}

/**
 * Plot result from the beam analysis calculation into a graph
 */
class AnalysisPlotter {
    constructor(container) {
        this.container = container;
    }

    /**
     * Plot equation.
     *
     * @param {Object{beam : Beam, load : float, equation: Function}}  The equation data
     */
    plot(data) {
        console.log('Plotting data : ', data);

        const points = [];
        const { primarySpan, secondarySpan } = data.beam;
        const range = (primarySpan || 0) + (secondarySpan || 0);

        for (let x = 0; x <= range; x++) {
            const point = data.equation(x);
            points.push(point);
        }

        const chartCanvas = document.getElementById(this.container);
        
        const chartData = {
            datasets: [{
                data: points.flat(),
                fill: true,
            }]
        };
        
        const chartConfig = {
            type: 'line',
            data: chartData,
            options: {
                scales: {
                    x: {
                        type: 'linear',
                        title: {
                            display: true,
                            text: CHART_LABLES[this.container].xAxisLabel,
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: CHART_LABLES[this.container].yAxisLabel,
                        }
                    },
                },
                plugins: {
                    legend: {
                        display: false,
                    },
                    title: {
                        display: true,
                        text: CHART_LABLES[this.container].chartTitle,
                    }
                }
            }
        };

        const checkChart = Chart.getChart(this.container);

        if (checkChart) {
            checkChart.destroy();
        }
        new Chart(chartCanvas, chartConfig);
    }
}