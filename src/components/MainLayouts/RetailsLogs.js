// No changes to imports and ChartJS.register()

import { Bar, Doughnut, Line } from "react-chartjs-2";

export const RetailsLogs = () => {
  const productViewsData = {
    labels: ['Cosmetics', 'Electronics', 'Accessories', 'Other'],
    datasets: [
      {
        label: 'Views',
        data: [4500, 3700, 1900, 1100],
        backgroundColor: '#00BCD4',
        borderRadius: 6,
        barThickness: 25,
      },
    ],
  };

  const revenueByCategoryData = {
    labels: ['Cosmetics', 'Electronics', 'Accessories'],
    datasets: [
      {
        data: [18, 34, 18],
        backgroundColor: ['#00BCD4', '#26C6DA', '#80DEEA'],
        borderWidth: 1,
      },
    ],
  };

  const transactionOverTimeData = {
    labels: ['6:00', '9:00', '12:00', '15:00', '18:00', '21:00', '24:00'],
    datasets: [
      {
        label: 'Transactions',
        data: [10, 20, 70, 50, 30, 20, 20],
        borderColor: '#00BCD4',
        backgroundColor: 'rgba(0,188,212,0.2)',
        fill: true,
        tension: 0.4,
      },
    ],
  };

  return (
    <div className="content-wrapper">
      <section className="content dataTableContent">
        <div className="container-fluid">
          <div className="retail-graphs-grid">
            <h3 className="retail-title">Onboard Shopping Behavior</h3>

            <div className="retail-box">
              <h4>Product Views</h4>
              <Bar data={productViewsData} options={{ responsive: true, plugins: { legend: { display: false } } }} />
            </div>

            <div className="retail-box funnel-box">
              <h4>Viewed Product</h4>
              <div className="funnel-chart">
                <div className="funnel-step">Added to Cart <span>3,206</span></div>
                <div className="funnel-step">Wishlist <span>1,256</span></div>
                <div className="funnel-step">Purchased <span>1,042</span></div>
              </div>
            </div>

            <div className="retail-box">
              <h4>Revenue by Category</h4>
              <div className="donut-wrapper">
                <Doughnut
                  data={revenueByCategoryData}
                  options={{
                    responsive: true,
                    plugins: {
                      legend: {
                        position: 'bottom',
                      },
                    },
                    cutout: '70%',
                  }}
                />
                <div className="donut-center">
                  <span>48%</span>
                </div>
              </div>
            </div>

            <div className="retail-box wide">
              <h4>Transactions over Time</h4>
              <Line data={transactionOverTimeData} options={{ responsive: true, plugins: { legend: { display: false } } }} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
