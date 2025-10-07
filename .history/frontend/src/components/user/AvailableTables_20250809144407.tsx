```typescript
import React from 'react';
import type { Table } from '../../types/types';

interface AvailableTablesProps {
  tables: Table[];
  onSelectTable: (tableId: string) => void;
}

const AvailableTables: React.FC<AvailableTablesProps> = ({ tables, onSelectTable }) => {
  return (
    <div className="mb-6">
      <h2 className="text-2xl font-bold mb-4">Bàn khả dụng</h2>
      {tables.length === 0 ? (
        <p className="text-gray-500">Không có bàn nào khả dụng.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tables.map((table) => (
            <div
              key={table._id}
              className="border rounded-lg p-4 hover:shadow-lg cursor-pointer"
              onClick={() => onSelectTable(table._id)}
            >
              <img
                src={table.image}
                alt={`Bàn ${table.tableNumber}`}
                className="w-full h-32 object-cover rounded mb-2"
              />
              <h3 className="text-lg font-semibold">Bàn {table.tableNumber}</h3>
              <p>Số chỗ ngồi: {table.seatCount}</p>
              <p>Vị trí: {table.position}</p>
              <p>{table.description}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AvailableTables;
```