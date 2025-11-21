import React from 'react';

interface ResponsiveTableProps<T> {
    headers: string[];
    data: T[];
    renderRow: (item: T) => React.ReactNode;
}

const ResponsiveTable = <T extends { id: any }>({ headers, data, renderRow }: ResponsiveTableProps<T>) => {
    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                    <tr>
                        {headers.map((header) => (
                            <th key={header} scope="col" className="px-6 py-3">
                                {header}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {data.map((item) => (
                       <React.Fragment key={item.id}>{renderRow(item)}</React.Fragment>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default ResponsiveTable;
