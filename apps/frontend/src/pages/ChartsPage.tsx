import { useState, useEffect, useContext, useCallback } from 'react';
import { AuthContext } from '../context/AuthContext';
import { getLabParameters } from '../api/queries/getLabParameters';
import { getLabResults } from '../api/queries/getLabResults';
import { LabParameter, LabResult } from '../api/types/medicalRecord';
import { Search, TrendingUp, Calendar, Activity } from 'lucide-react';
import { Input } from '../components/ui/Input';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const ChartsPage = () => {
  const { userData } = useContext(AuthContext);
  const [labParameters, setLabParameters] = useState<LabParameter[]>([]);
  const [selectedParameter, setSelectedParameter] = useState<LabParameter | null>(null);
  const [labResults, setLabResults] = useState<LabResult[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingResults, setLoadingResults] = useState(false);

  const fetchLabParameters = useCallback(async () => {
    if (!userData) return;

    try {
      setLoading(true);
      const response = await getLabParameters({
        userId: userData.id,
        pageSize: 1000,
      });
      setLabParameters(response.data);
    } catch (error) {
      console.error('Error fetching lab parameters:', error);
    } finally {
      setLoading(false);
    }
  }, [userData]);

  const fetchLabResults = useCallback(
    async (parameterId: string) => {
      if (!userData) return;

      try {
        setLoadingResults(true);
        const response = await getLabResults({
          userId: userData.id,
          parameterId,
        });

        // Extract data from response
        const results = response.data || [];
        setLabResults(results.sort((a, b) => new Date(a.examinedAt).getTime() - new Date(b.examinedAt).getTime()));
      } catch (error) {
        console.error('Error fetching lab results:', error);
      } finally {
        setLoadingResults(false);
      }
    },
    [userData],
  );

  useEffect(() => {
    if (userData) {
      fetchLabParameters();
    }
  }, [userData, fetchLabParameters]);

  useEffect(() => {
    if (selectedParameter && userData) {
      fetchLabResults(selectedParameter.id);
    }
  }, [selectedParameter, userData, fetchLabResults]);

  const filteredParameters = labParameters.filter((param) =>
    param.name.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  if (!userData) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">Musisz być zalogowany, aby zobaczyć wykresy.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex h-screen">
        {/* Sidebar */}
        <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
          <div className="p-6 border-b border-gray-200">
            <h1 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-teal-600" />
              Wykresy
            </h1>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                type="text"
                placeholder="Szukaj parametru..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 h-10 border-gray-200 focus:border-teal-500 focus:ring-teal-500/20"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="p-6">
                <div className="space-y-3">
                  {[...Array(8)].map((_, i) => (
                    <div
                      key={i}
                      className="animate-pulse"
                    >
                      <div className="h-12 bg-gray-200 rounded-lg"></div>
                    </div>
                  ))}
                </div>
              </div>
            ) : filteredParameters.length === 0 ? (
              <div className="p-6 text-center">
                <Activity className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">
                  {searchTerm ? 'Nie znaleziono parametrów' : 'Brak dostępnych parametrów'}
                </p>
              </div>
            ) : (
              <div className="p-4 space-y-2">
                {filteredParameters.map((parameter) => (
                  <button
                    key={parameter.id}
                    onClick={() => setSelectedParameter(parameter)}
                    className={`w-full text-left p-3 rounded-lg border transition-all duration-200 hover:shadow-md cursor-pointer ${
                      selectedParameter?.id === parameter.id
                        ? 'bg-teal-50 border-teal-200 shadow-sm'
                        : 'bg-white border-gray-200 hover:border-teal-200'
                    }`}
                  >
                    <div className="font-medium text-gray-900 text-sm">{parameter.name}</div>
                    <div className="text-xs text-gray-500 mt-1">{parameter.unit}</div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Main content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {selectedParameter ? (
            <div className="flex-1 p-6">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-full flex flex-col">
                <div className="p-6 border-b border-gray-200">
                  <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-teal-600" />
                    {selectedParameter.name}
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">Jednostka: {selectedParameter.unit}</p>
                </div>
                <div className="flex-1 p-6">
                  {loadingResults ? (
                    <div className="flex items-center justify-center h-full">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
                    </div>
                  ) : labResults.length === 0 ? (
                    <div className="flex items-center justify-center h-full">
                      <div className="text-center">
                        <Activity className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500">Brak danych dla tego parametru</p>
                      </div>
                    </div>
                  ) : (
                    <LabResultChart
                      results={labResults}
                      parameter={selectedParameter}
                    />
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <TrendingUp className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Wybierz parametr laboratoryjny</h3>
                <p className="text-gray-500">
                  Wybierz parametr z listy po lewej stronie, aby zobaczyć wykres z historią wyników.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Chart component
interface LabResultChartProps {
  results: LabResult[];
  parameter: LabParameter;
}

const LabResultChart = ({ results, parameter }: LabResultChartProps) => {
  if (results.length === 0) {
    return null;
  }

  // Prepare data for Chart.js
  const sortedResults = results.sort((a, b) => new Date(a.examinedAt).getTime() - new Date(b.examinedAt).getTime());

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pl-PL', {
      month: '2-digit',
      day: '2-digit',
      year: 'numeric',
    });
  };

  const labels = sortedResults.map((result) => formatDate(result.examinedAt));
  const values = sortedResults.map((result) => result.value);

  // Get normal ranges if available
  const normalMins = sortedResults.map((r) => r.normalMin).filter((min) => min !== undefined) as number[];
  const normalMaxs = sortedResults.map((r) => r.normalMax).filter((max) => max !== undefined) as number[];

  // Create datasets - no need for normal range datasets since we use custom plugin
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const datasets: any[] = [
    {
      label: `${parameter.name} (${parameter.unit})`,
      data: values,
      borderColor: 'rgb(20, 184, 166)',
      backgroundColor: 'transparent',
      borderWidth: 3,
      fill: false, // Remove fill
      tension: 0.4,
      pointBackgroundColor: sortedResults.map((result) => {
        const isOutOfRange =
          (normalMins.length > 0 && result.value < Math.min(...normalMins)) ||
          (normalMaxs.length > 0 && result.value > Math.max(...normalMaxs));
        return isOutOfRange ? 'rgb(239, 68, 68)' : 'rgb(20, 184, 166)';
      }),
      pointBorderColor: 'white',
      pointBorderWidth: 2,
      pointRadius: 6,
      pointHoverRadius: 8,
    },
  ];

  // Calculate Y-axis range based on normal ranges
  let yAxisMin: number | undefined;
  let yAxisMax: number | undefined;

  if (normalMins.length > 0 && normalMaxs.length > 0) {
    const overallNormalMin = Math.min(...normalMins);
    const overallNormalMax = Math.max(...normalMaxs);

    console.log('📊 Normal range data:', {
      normalMins,
      normalMaxs,
      overallNormalMin,
      overallNormalMax,
      sampleResults: sortedResults.slice(0, 2),
    });

    // Always start from 0 and extend normalMax by 2x
    yAxisMin = 0;
    yAxisMax = overallNormalMax * 2;

    console.log('📊 Calculated Y-axis range:', { yAxisMin, yAxisMax });
  } else {
    // Always start from 0 even without normal ranges
    yAxisMin = 0;
    console.log('📊 No normal range data available, starting from 0');
  }

  const chartData = {
    labels,
    datasets,
  };

  // Calculate normal range values for drawing reference lines
  const normalMinValue = normalMins.length > 0 ? Math.min(...normalMins) : null;
  const normalMaxValue = normalMaxs.length > 0 ? Math.max(...normalMaxs) : null;

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false, // Hide legend to reduce clutter
      },
      title: {
        display: false,
      },
      tooltip: {
        mode: 'index' as const,
        intersect: false,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: 'rgba(20, 184, 166, 0.5)',
        borderWidth: 1,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        filter: (tooltipItem: any) => {
          // Only show tooltip for the main data line (first dataset)
          return tooltipItem.datasetIndex === 0;
        },
        callbacks: {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          label: function (context: any) {
            // Simple tooltip: just value and unit
            return `${context.parsed.y} ${parameter.unit}`;
          },
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          title: function (tooltipItems: any) {
            // Show the date as title
            return tooltipItems[0].label;
          },
        },
      },
    },
    interaction: {
      mode: 'nearest' as const,
      axis: 'x' as const,
      intersect: false,
    },
    scales: {
      x: {
        type: 'category' as const,
        display: true,
        title: {
          display: true,
          text: 'Data badania',
          font: {
            weight: 'bold' as const,
          },
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
        ticks: {
          padding: 10,
          maxTicksLimit: 10, // Limit number of ticks for better spacing
        },
        offset: false, // Don't offset the data points
        bounds: 'data' as const, // Use data bounds instead of ticks
      },
      y: {
        display: true,
        title: {
          display: true,
          text: `${parameter.name} (${parameter.unit})`,
          font: {
            weight: 'bold' as const,
          },
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
        min: yAxisMin,
        max: yAxisMax,
      },
    },
    elements: {
      point: {
        hoverBackgroundColor: 'white',
      },
    },
    animation: {
      duration: 1000,
      easing: 'easeInOutQuart' as const,
    },
  };

  // Custom plugin to draw horizontal reference lines
  const normalRangePlugin = {
    id: 'normalRangeLines',
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    afterDraw: (chart: any) => {
      if (!normalMinValue && !normalMaxValue) return;

      const ctx = chart.ctx;
      const chartArea = chart.chartArea;

      // Save the current state
      ctx.save();

      // Set line style for normal range lines
      ctx.strokeStyle = 'rgba(156, 163, 175, 0.8)'; // Gray color for better distinction
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 4]); // Slightly longer dashes for better visibility

      // Draw normal min line
      if (normalMinValue !== null) {
        const yScale = chart.scales.y;
        const yPixel = yScale.getPixelForValue(normalMinValue);

        ctx.beginPath();
        ctx.moveTo(chartArea.left, yPixel);
        ctx.lineTo(chartArea.right, yPixel);
        ctx.stroke();
      }

      // Draw normal max line
      if (normalMaxValue !== null) {
        const yScale = chart.scales.y;
        const yPixel = yScale.getPixelForValue(normalMaxValue);

        ctx.beginPath();
        ctx.moveTo(chartArea.left, yPixel);
        ctx.lineTo(chartArea.right, yPixel);
        ctx.stroke();
      }

      // Restore the state
      ctx.restore();
    },
  };

  return (
    <div className="w-full h-full min-h-[400px] p-4">
      <div className="h-[400px] w-full">
        <Line
          data={chartData}
          options={options}
          plugins={[normalRangePlugin]}
        />
      </div>

      {/* Simple legend for value indicators */}
      {(normalMins.length > 0 || normalMaxs.length > 0) && (
        <div className="mt-4 flex items-center justify-center gap-6 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-teal-500 rounded-full"></div>
            <span className="text-gray-600">Wartość w normie</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            <span className="text-gray-600">Wartość poza normą</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-0.5 bg-gray-400 border-dashed"></div>
            <span className="text-gray-600">Zakres normy</span>
          </div>
        </div>
      )}
    </div>
  );
};
export default ChartsPage;
