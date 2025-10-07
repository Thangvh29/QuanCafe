import React from 'react';
import Slider from 'react-slick';
import type { Table } from '../../types/types';

interface AvailableTablesProps {
  tables: Table[];
  onSelectTable: (tableId: string) => void;
}

const AvailableTables: React.FC<AvailableTablesProps> = ({ tables, onSelectTable }) => {
  const settings = {
    dots: true,
    infinite: tables.length > 1,
    speed: 500,
    slidesToShow: Math.min(tables.length, 3),
    slidesToScroll: 1,
    arrows: true,
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: Math.min(tables.length, 2),
          slidesToScroll: 1,
        },
      },
      {
        breakpoint: 640,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
        },
      },
    ],
  };

  return (
    <div className="mb-6">
      <h2 className="text-2xl font-bold mb-4 text-gray-800">Bàn khả dụng</h2>
      {tables.length === 0 ? (
        <p className="text-gray-500 text-center">Không có bàn nào khả dụng.</p>
      ) : (
        <>
          <Slider {...settings} className="px-2">
            {tables.map((table) => (
              <div key={table._id} className="p-2">
                <div
                  className="border rounded-lg p-4 bg-white shadow-md hover:shadow-xl transition-shadow duration-300 cursor-pointer"
                  onClick={() => onSelectTable(table._id)}
                >
                  <img
                    src={table.image || 'https://via.placeholder.com/150'}
                    alt={`Bàn ${table.tableNumber}`}
                    className="w-full h-40 object-cover rounded-md mb-3"
                  />
                  <h3 className="text-lg font-semibold text-gray-800">Bàn {table.tableNumber}</h3>
                  <p className="text-gray-600">Số chỗ ngồi: {table.seatCount}</p>
                  <p className="text-gray-600">Vị trí: {table.position}</p>
                  <p className="text-gray-500 text-sm">{table.description}</p>
                  {table.qrCode && (
                    <img
                      src={table.qrCode}
                      alt={`QR Code Bàn ${table.tableNumber}`}
                      className="w-24 h-24 mt-2 mx-auto"
                    />
                  )}
                </div>
              </div>
            ))}
          </Slider>
          <div className="mt-4">
            <h3 className="text-lg font-bold">Debug: Danh sách bàn</h3>
            <pre className="text-sm bg-gray-100 p-2 rounded">{JSON.stringify(tables, null, 2)}</pre>
          </div>
        </>
      )}
    </div>
  );
};

export default AvailableTables;