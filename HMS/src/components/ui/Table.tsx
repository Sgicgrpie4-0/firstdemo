import React from 'react';

interface Column<T> {
  key: string;
  header: string;
  render?: (item: T) => React.ReactNode;
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  onRowClick?: (item: T) => void;
  emptyMessage?: string;
}

export function Table<T extends Record<string, any>>({
  columns,
  data,
  onRowClick,
  emptyMessage = 'No data available',
}: TableProps<T>) {
  const renderRows = () => {
    if (data.length === 0) {
      return (
        <tr>
          <td colSpan={columns.length} className="px-6 py-4 text-center text-gray-500">
            {emptyMessage}
          </td>
        </tr>
      );
    }
        return data.map((item, index) => (
          <tr
            key={index}
            onClick={() => onRowClick?.(item)}
            className={`transition-all duration-200 ${
              onRowClick 
                ? 'cursor-pointer hover:bg-gradient-to-r hover:from-primary-50 hover:to-transparent hover:shadow-sm' 
                : 'hover:bg-gray-50'
            }`}
            style={{ animationDelay: `${index * 0.05}s` }}
          >
                  {columns.map((column) => (
                    <td key={column.key} className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 font-medium transition-colors duration-200">
                      {column.render ? column.render(item, index) : item[column.key]}
                    </td>
                  ))}
          </tr>
        ));
  };

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 animate-fade-in">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gradient-to-r from-gray-50 via-gray-100 to-gray-50">
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                className="px-6 py-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider transition-colors duration-200"
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {renderRows()}
        </tbody>
      </table>
    </div>
  );
}
