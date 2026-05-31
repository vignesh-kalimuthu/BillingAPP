"use client";

interface Props {
  billNumber: number;
  total: number;
  change: number;
  billType: "PARCEL" | "DINING";
  tokenNumber?: number;
  onNewBill: () => void;
}

export default function BillSuccess({ billNumber, total, billType, tokenNumber, onNewBill }: Props) {
  const isOffline  = billNumber === 0;
  const isParcel   = billType === "PARCEL";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-xs overflow-hidden border border-gray-100">

        {/* Header */}
        <div className={`px-6 py-6 text-center ${isParcel ? "bg-orange-50" : "bg-green-50"}`}>
          {/* Token number — prominent for Parcel */}
          {isParcel && tokenNumber && (
            <div className="mb-4">
              <p className="text-xs font-semibold text-orange-500 uppercase tracking-widest mb-1">Token Number</p>
              <div className="w-20 h-20 bg-orange-500 rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-orange-200">
                <span className="text-4xl font-black text-white">{tokenNumber}</span>
              </div>
            </div>
          )}

          {!isParcel && (
            <div className="w-16 h-16 bg-white border-2 border-green-200 rounded-full flex items-center justify-center mx-auto mb-3 shadow-sm">
              <span className="text-3xl">✅</span>
            </div>
          )}

          <p className="font-black text-gray-800 text-lg">
            {isParcel ? "Parcel Bill Saved!" : isOffline ? "Saved Offline!" : "Bill Saved!"}
          </p>
          <p className="text-sm text-gray-500 mt-0.5">
            {isOffline ? "Will sync when back online" : "Saved successfully"}
          </p>
        </div>

        {/* Details */}
        <div className="px-6 py-4 space-y-3">
          <div className={`rounded-xl p-4 space-y-2.5 ${isParcel ? "bg-orange-50/60" : "bg-gray-50"}`}>
            {isParcel && tokenNumber && (
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Token No.</span>
                <span className="font-black text-orange-600 text-lg">#{tokenNumber}</span>
              </div>
            )}
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">Bill No.</span>
              <span className="font-bold text-gray-900 font-mono">
                {isOffline ? "—" : `#${String(billNumber).padStart(4, "0")}`}
              </span>
            </div>
            <div className="border-t border-dashed border-gray-200" />
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">Total</span>
              <span className="font-black text-gray-900 text-lg">₹{total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-500">Type</span>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                isParcel ? "bg-orange-100 text-orange-700" : "bg-indigo-100 text-indigo-700"
              }`}>
                {isParcel ? "Parcel" : "Dining"}
              </span>
            </div>
          </div>

          <button
            onClick={onNewBill}
            className="w-full py-3.5 rounded-2xl border-2 border-indigo-500 text-indigo-700 font-bold text-sm hover:bg-indigo-500 hover:text-white transition-all active:scale-[0.98]"
          >
            + New Bill
          </button>
        </div>
      </div>
    </div>
  );
}
