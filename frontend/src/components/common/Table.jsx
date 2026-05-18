export default function Table({ columns, data, emptyMessage = 'Belum ada data.', rowKey = 'id' }) {
  return (
    <div className="overflow-hidden rounded-xl border border-parchment-200 bg-parchment-50 shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-parchment-200 text-sm">
          <thead className="bg-parchment-100">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={`px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-ink-600 ${col.headerClassName || ''}`}
                  style={{ width: col.width }}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-parchment-200 bg-parchment-50">
            {data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-10 text-center text-ink-500">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((row) => (
                <tr key={row[rowKey]} className="hover:bg-parchment-100/60">
                  {columns.map((col) => (
                    <td key={col.key} className={`px-4 py-3 align-middle ${col.className || ''}`}>
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
