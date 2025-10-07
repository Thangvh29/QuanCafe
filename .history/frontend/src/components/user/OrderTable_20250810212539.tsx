{scanning && (
  <div className="mt-4">
    <Scanner
      onScan={(detectedCodes) => {
        if (detectedCodes.length > 0) {
          handleScanResult(detectedCodes[0].rawValue);
        }
      }}
      onError={(error) => {
        console.error('QR Scanner error:', error);
        setError('Không thể quét QR.');
      }}
      constraints={{ facingMode: 'environment' }}
      scanDelay={500}
      // ... bạn có thể thêm formats, paused, components tùy chỉnh nếu muốn
    />
    <button
      onClick={() => setScanning(false)}
      className="mt-2 bg-gray-500 text-white px-4 py-2 rounded"
    >
      Đóng camera
    </button>
  </div>
)}
