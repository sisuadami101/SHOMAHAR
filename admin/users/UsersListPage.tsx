
import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth'; // Import Auth Hook
import { AdminUser } from '../../types';
import Pagination from '../components/Pagination';
import { exportToCsv } from '../../utils/csvExporter';
import MoreVerticalIcon from '../../components/icons/MoreVerticalIcon';
import CheckCircleIcon from '../../components/icons/CheckCircleIcon';
import AlertCircleIcon from '../../components/icons/AlertCircleIcon';

const ITEMS_PER_PAGE = 5;

const UsersListPage: React.FC = () => {
    const { allUsers: users, deleteUser, updateUser } = useAuth(); // Use live data
    const [currentPage, setCurrentPage] = useState(1);
    const [filters, setFilters] = useState({ search: '', role: 'All', status: 'All', membership: 'All' });
    const [sortConfig, setSortConfig] = useState<{ key: keyof AdminUser; direction: 'asc' | 'desc' } | null>(null);
    const [openActionMenu, setOpenActionMenu] = useState<number | null>(null);

    const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFilters({ ...filters, [e.target.name]: e.target.value });
        setCurrentPage(1);
    };

    const requestSort = (key: keyof AdminUser) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const filteredAndSortedUsers = useMemo(() => {
        let filtered = [...users];
        if (filters.search) {
            const searchTerm = filters.search.toLowerCase();
            filtered = filtered.filter(u => u.name.toLowerCase().includes(searchTerm) || u.email.toLowerCase().includes(searchTerm));
        }
        if (filters.role !== 'All') filtered = filtered.filter(u => u.role === filters.role);
        if (filters.status !== 'All') filtered = filtered.filter(u => u.status === filters.status);
        if (filters.membership !== 'All') filtered = filtered.filter(u => u.membership === filters.membership);

        if (sortConfig !== null) {
            filtered.sort((a, b) => {
                const aValue = a[sortConfig.key];
                const bValue = b[sortConfig.key];
                if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
                if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
                return 0;
            });
        }
        return filtered;
    }, [users, filters, sortConfig]);

    const paginatedUsers = filteredAndSortedUsers.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

    const handleInlineUpdate = (userId: number, field: 'role' | 'status' | 'membership', value: any) => {
        updateUser(userId, { [field]: value });
    };

    const handleDeleteUser = (userId: number) => {
        if (window.confirm('Are you sure you want to delete this user? This cannot be undone.')) {
            deleteUser(userId);
        }
        setOpenActionMenu(null);
    };

    const handleExport = () => {
        exportToCsv('users_export.csv', filteredAndSortedUsers.map(u => ({
            id: u.id, name: u.name, email: u.email, role: u.role, status: u.status,
            membership: u.membership, loyaltyPoints: u.loyaltyPoints, joinedDate: u.joinedDate, lastLogin: u.lastLogin,
        })));
    };
    
    const getRoleColor = (role: string) => {
        switch(role) {
            case 'Admin': return 'bg-red-100 text-red-800';
            case 'Staff': return 'bg-blue-100 text-blue-800';
            case 'VIP': return 'bg-yellow-100 text-yellow-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };
    
    const getStatusColor = (status: string) => {
        switch(status) {
            case 'Active': return 'bg-green-100 text-green-800';
            case 'Suspended': return 'bg-orange-100 text-orange-800';
            case 'Inactive': return 'bg-gray-100 text-gray-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };
    
    const SortableHeader: React.FC<{ sortKey: keyof AdminUser, children: React.ReactNode }> = ({ sortKey, children }) => (
        <th scope="col" className="px-6 py-3 cursor-pointer" onClick={() => requestSort(sortKey)}>
            <div className="flex items-center">
                {children}
                {sortConfig?.key === sortKey && (sortConfig.direction === 'asc' ? ' ▲' : ' ▼')}
            </div>
        </th>
    );

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">User Management</h1>
                <div className="flex items-center gap-2">
                     <button onClick={handleExport} className="bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300 py-2 px-4 rounded-lg hover:bg-green-200 transition text-sm font-semibold">Export as CSV</button>
                    <Link to="/admin/users/edit/new" className="bg-primary-600 text-white py-2 px-4 rounded-lg hover:bg-primary-700 transition">
                        Add User
                    </Link>
                </div>
            </div>

            <div className="mb-4 p-4 bg-white dark:bg-gray-800 rounded-lg shadow-md flex flex-col md:flex-row items-center gap-4">
                <input type="text" placeholder="Search by name or email..." name="search" value={filters.search} onChange={handleFilterChange} className="flex-grow p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 w-full md:w-auto"/>
                <select name="role" value={filters.role} onChange={handleFilterChange} className="p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 w-full md:w-auto">
                    <option value="All">All Roles</option>
                    <option value="Admin">Admin</option>
                    <option value="Staff">Staff</option>
                    <option value="VIP">VIP</option>
                    <option value="Customer">Customer</option>
                </select>
                 <select name="status" value={filters.status} onChange={handleFilterChange} className="p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 w-full md:w-auto">
                    <option value="All">All Statuses</option>
                    <option value="Active">Active</option>
                    <option value="Suspended">Suspended</option>
                    <option value="Inactive">Inactive</option>
                </select>
                 <select name="membership" value={filters.membership} onChange={handleFilterChange} className="p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 w-full md:w-auto">
                    <option value="All">All Tiers</option>
                    <option value="Platinum">Platinum</option>
                    <option value="Gold">Gold</option>
                    <option value="None">None</option>
                </select>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                        <tr>
                            <SortableHeader sortKey="name">User</SortableHeader>
                            <SortableHeader sortKey="role">Role</SortableHeader>
                            <SortableHeader sortKey="status">Status</SortableHeader>
                            <SortableHeader sortKey="membership">Membership</SortableHeader>
                            <SortableHeader sortKey="loyaltyPoints">Loyalty Points</SortableHeader>
                            <SortableHeader sortKey="lastLogin">Last Login</SortableHeader>
                            <th scope="col" className="px-6 py-3">Verification</th>
                            <th scope="col" className="px-6 py-3 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedUsers.map(user => (
                            <tr key={user.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                <td className="px-6 py-4">
                                    <div className="flex items-center">
                                        <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full mr-3" />
                                        <div>
                                            <div className="font-semibold text-gray-900 dark:text-white">{user.name}</div>
                                            <div className="text-xs text-gray-500">{user.email}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <select value={user.role} onChange={(e) => handleInlineUpdate(user.id, 'role', e.target.value)} className={`text-xs font-semibold p-1 rounded-md border-transparent ${getRoleColor(user.role)}`}>
                                        <option>Admin</option><option>Staff</option><option>VIP</option><option>Customer</option>
                                    </select>
                                </td>
                                 <td className="px-6 py-4">
                                     <select value={user.status} onChange={(e) => handleInlineUpdate(user.id, 'status', e.target.value)} className={`text-xs font-semibold p-1 rounded-md border-transparent ${getStatusColor(user.status)}`}>
                                        <option>Active</option><option>Suspended</option><option>Inactive</option>
                                    </select>
                                </td>
                                <td className="px-6 py-4">
                                    <select value={user.membership} onChange={(e) => handleInlineUpdate(user.id, 'membership', e.target.value)} className="text-xs font-semibold p-1 rounded-md border-transparent bg-gray-100 dark:bg-gray-700">
                                        <option>None</option><option>Gold</option><option>Platinum</option>
                                    </select>
                                </td>
                                <td className="px-6 py-4 font-semibold">{user.loyaltyPoints}</td>
                                <td className="px-6 py-4">{user.lastLogin}</td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-2">
                                        {user.verification.email ? <CheckCircleIcon className="w-5 h-5 text-green-500" title="Email Verified"/> : <AlertCircleIcon className="w-5 h-5 text-yellow-500" title="Email Not Verified"/>}
                                        {user.verification.phone ? <CheckCircleIcon className="w-5 h-5 text-green-500" title="Phone Verified"/> : <AlertCircleIcon className="w-5 h-5 text-yellow-500" title="Phone Not Verified"/>}
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-right">
                                     <div className="relative">
                                        <button onClick={() => setOpenActionMenu(openActionMenu === user.id ? null : user.id)} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
                                            <MoreVerticalIcon className="w-5 h-5" />
                                        </button>
                                        {openActionMenu === user.id && (
                                            <div onMouseLeave={() => setOpenActionMenu(null)} className="absolute right-0 mt-2 w-36 bg-white dark:bg-gray-700 border rounded-md shadow-lg z-10">
                                                <ul>
                                                    <li><Link to={`/admin/users/edit/${user.id}`} className="block px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-600">Edit User</Link></li>
                                                     <li><button onClick={() => handleInlineUpdate(user.id, 'status', 'Suspended')} className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-600">Suspend</button></li>
                                                    <li><button onClick={() => handleDeleteUser(user.id)} className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100 dark:hover:bg-gray-600">Delete User</button></li>
                                                </ul>
                                            </div>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <Pagination currentPage={currentPage} totalPages={Math.ceil(filteredAndSortedUsers.length / ITEMS_PER_PAGE)} onPageChange={setCurrentPage} />
        </div>
    );
};

export default UsersListPage;
