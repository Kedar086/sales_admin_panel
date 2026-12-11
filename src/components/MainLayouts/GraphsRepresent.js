import React from 'react';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
} from 'chart.js';
import '../../assets/scss/graph.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

export const GraphsRepresent = () => {
  const contentData = {
    labels: ['Movies', 'Music', 'TV Shows', 'Kids'],
    datasets: [
      {
        label: 'CTR %',
        data: [3.1, 2.4, 1.5, 1.4],
        backgroundColor: '#00BCD4',
        borderRadius: 6,
        barThickness: 25,
      },
    ],
  };

  const donutData = {
    labels: ['Seatback Screen', 'BYOD', 'Video Ad'],
    datasets: [
      {
        data: [50, 30, 20],
        backgroundColor: ['#00BCD4', '#26C6DA', '#80DEEA'],
        borderWidth: 1,
      },
    ],
  };

  const lineData = {
    labels: ['0h', '1h', '2h', '3h', '4h'],
    datasets: [
      {
        label: 'CTR %',
        data: [2.0, 2.5, 3.6, 3.0, 2.6],
        borderColor: '#00BCD4',
        backgroundColor: 'rgba(0,188,212,0.2)',
        fill: true,
        tension: 0.4,
      },
    ],
  };

  // const dummyMap = require('../../assets/images/usa-map-placeholder.png'); // Replace with your map

  return (
    <div className="content-wrapper">
      <section className="content dataTableContent">
        <div className="container-fluid">
          <div className="graphs-wrapper">
            <div className="graphs-dashboard">
              <div className="graph-box">
                <h4>Total CTR Overview</h4>
                <div className="text-center">
                  <p><strong>420,599</strong> Ad Impressions</p>
                  <p><strong>12,171</strong> Ad Clicks</p>
                  <p style={{ fontSize: '1.2rem' }}><strong>2.9%</strong> CTR</p>
                </div>
                <div style={{ height: "220px", width: "220px", margin: "0 auto" }}>
                  <Doughnut
                    data={donutData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: {
                          position: 'bottom',
                          labels: {
                            boxWidth: 12,
                            font: { size: 12 },
                          },
                        },
                      },
                    }}
                  />
                </div>

              </div>

              {/* <div className="graph-box">
          <h4>Route-Based CTR</h4>
          <img src={dummyMap} alt="CTR Map" className="route-map" />
        </div> */}

              <div className="graph-box">
                <h4>Content-Based CTR</h4>
                <Bar data={contentData} options={{ responsive: true, plugins: { legend: { display: false } } }} />
              </div>

              <div className="graph-box">
                <h4>Time-Based CTR Trends</h4>
                <Line data={lineData} options={{ responsive: true, plugins: { legend: { display: false } } }} />
              </div>
            </div>
          </div>
        </div></section></div>
  );
};
