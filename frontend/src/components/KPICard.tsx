interface KPICardProps {
  label:    string;
  value:    number;
  color:    'green' | 'red' | 'blue';
}

const colorMap = {
  green: 'text-green-600 bg-green-50',
  red:   'text-red-500   bg-red-50',
  blue:  'text-blue-600  bg-blue-50',
};

export function KPICard({ label, value, color }: KPICardProps) {
  const formatted = new Intl.NumberFormat('en-IN', {
    style:    'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5">
      <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-2">
        {label}
      </p>
      <p className={`text-2xl font-semibold ${colorMap[color].split(' ')[0]}`}>
        {formatted}
      </p>
    </div>
  );
}