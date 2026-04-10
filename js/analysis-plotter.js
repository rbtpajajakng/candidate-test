'use strict';

/**
 * Plot result from the beam analysis calculation into a graph
 */
class AnalysisPlotter {
    constructor(container) {
        this.container = container;
    }

    chartTitles = {
        deflection_plot: {
            chartLabel: 'Deflection Plot',
            xAxisLabel: 'Span (M)',
            yAxisLabel: 'Bending Moment (kNm)',
        },
        shear_force_plot: {
            chartLabel: 'Shear Force Plot',
            xAxisLabel: 'Span (M)',
            yAxisLabel: 'Shear Force (kN)',
        },
        bending_moment_plot: {
            chartLabel: 'Bending Moment Plot',
            xAxisLabel: 'Span (M)',
            yAxisLabel: 'Deflection (mm)',
        },
    }

    /**
     * Plot equation.
     *
     * @param {Object{beam : Beam, load : float, points: Function}}  The equation data
     */
    plot(data) {
        console.log('Plotting data : ', data);

        const chartCanvas = document.getElementById(this.container);
        
        const chartData = {
            datasets: [{
                data: data.points,
                fill: true,
            }]
        };
        
        const chartConfig = {
            type: 'line',
            data: chartData,
            options: {
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: this.chartTitles[this.container].xAxisLabel,
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: this.chartTitles[this.container].yAxisLabel,
                        }
                    },
                },
                plugins: {
                    legend: {
                        display: false,
                    },
                    title: {
                        display: true,
                        text: this.chartTitles[this.container].chartLabel,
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