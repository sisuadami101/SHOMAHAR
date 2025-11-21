import React, { useState, useMemo } from 'react';
import { adminRoles, permissionModules } from '../../data/adminRoles';
import { Role, PermissionModule, PermissionAction } from '../../types';
import LockIcon from '../../components/icons/LockIcon';

const RolesPermissions: React.FC = () => {
    const [roles, setRoles] = useState<Role[]>(adminRoles);
    const [selectedRoleId, setSelectedRoleId] = useState<string>(adminRoles[0].id);
    const [newRoleName, setNewRoleName] = useState('');
    const [isAddingRole, setIsAddingRole] = useState(false);

    const selectedRole = useMemo(() => roles.find(r => r.id === selectedRoleId), [roles, selectedRoleId]);

    const handlePermissionChange = (moduleKey: string, actionKey: PermissionAction, checked: boolean) => {
        if (!selectedRole || selectedRole.isCore) return;

        setRoles(prevRoles => prevRoles.map(role => {
            if (role.id !== selectedRoleId) return role;

            const currentPermissions = role.permissions[moduleKey] || [];
            let newPermissions: PermissionAction[];

            if (checked) {
                newPermissions = [...currentPermissions, actionKey];
            } else {
                newPermissions = currentPermissions.filter(p => p !== actionKey);
            }

            return {
                ...role,
                permissions: { ...role.permissions, [moduleKey]: newPermissions }
            };
        }));
    };

    const handleSelectAll = (moduleKey: string, moduleActions: PermissionModule['actions'], checked: boolean) => {
        if (!selectedRole || selectedRole.isCore) return;
        
        setRoles(prevRoles => prevRoles.map(role => {
             if (role.id !== selectedRoleId) return role;
             
             const newPermissions = checked ? moduleActions.map(a => a.key) : [];
             return {
                 ...role,
                 permissions: { ...role.permissions, [moduleKey]: newPermissions }
             };
        }));
    };
    
    const handleAddNewRole = () => {
        if (!newRoleName.trim()) return;
        const newRole: Role = {
            id: newRoleName.toLowerCase().replace(/\s+/g, '_'),
            name: newRoleName,
            description: 'Custom user role.',
            isCore: false,
            permissions: {}
        };
        setRoles([...roles, newRole]);
        setIsAddingRole(false);
        setNewRoleName('');
        setSelectedRoleId(newRole.id);
    };

    if (!selectedRole) return null;

    return (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="md:col-span-1">
                <h3 className="text-lg font-semibold mb-3">Roles</h3>
                <ul className="space-y-1">
                    {roles.map(role => (
                        <li key={role.id}>
                            <button
                                onClick={() => setSelectedRoleId(role.id)}
                                className={`w-full text-left p-3 rounded-lg text-sm transition-colors ${selectedRoleId === role.id ? 'bg-primary-600 text-white font-bold' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                            >
                                {role.name}
                            </button>
                        </li>
                    ))}
                </ul>
                <div className="mt-4">
                    {isAddingRole ? (
                        <div className="space-y-2">
                             <input type="text" placeholder="New role name..." value={newRoleName} onChange={e => setNewRoleName(e.target.value)} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600" />
                             <div className="flex gap-2">
                                 <button onClick={handleAddNewRole} className="w-full bg-green-500 text-white text-sm py-2 rounded-lg">Add</button>
                                 <button onClick={() => setIsAddingRole(false)} className="w-full bg-gray-200 dark:bg-gray-600 text-sm py-2 rounded-lg">Cancel</button>
                             </div>
                        </div>
                    ) : (
                        <button onClick={() => setIsAddingRole(true)} className="w-full bg-gray-200 dark:bg-gray-600 text-sm py-2 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500 transition">+ Add New Role</button>
                    )}
                </div>
            </div>
            <div className="md:col-span-3">
                <div className="flex justify-between items-start mb-3">
                    <div>
                        <h3 className="text-lg font-bold flex items-center">{selectedRole.name} {selectedRole.isCore && <LockIcon className="w-4 h-4 ml-2 text-gray-400" title="Core roles cannot be modified"/>}</h3>
                        <p className="text-sm text-gray-500">{selectedRole.description}</p>
                    </div>
                    <button className="bg-primary-600 text-white py-2 px-4 rounded-lg hover:bg-primary-700 transition">Save Changes</button>
                </div>
                
                <div className="space-y-4">
                    {permissionModules.map(module => {
                        const rolePermissionsForModule = selectedRole.permissions[module.key] || [];
                        const areAllSelected = module.actions.length > 0 && module.actions.every(action => rolePermissionsForModule.includes(action.key));
                        
                        return (
                            <div key={module.key} className="border rounded-lg p-4 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
                                <div className="flex justify-between items-center mb-3 border-b dark:border-gray-600 pb-2">
                                    <h4 className="font-semibold">{module.name}</h4>
                                    <label className="flex items-center space-x-2 text-sm">
                                        <input 
                                            type="checkbox" 
                                            className="rounded text-primary-500"
                                            checked={areAllSelected}
                                            disabled={selectedRole.isCore}
                                            onChange={(e) => handleSelectAll(module.key, module.actions, e.target.checked)}
                                        />
                                        <span>Select All</span>
                                    </label>
                                </div>
                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                                    {module.actions.map(action => (
                                        <label key={action.key} className="flex items-center space-x-2 text-sm">
                                            <input 
                                                type="checkbox"
                                                className="rounded text-primary-500"
                                                checked={rolePermissionsForModule.includes(action.key)}
                                                disabled={selectedRole.isCore}
                                                onChange={(e) => handlePermissionChange(module.key, action.key, e.target.checked)}
                                            />
                                            <span title={action.description} className="capitalize">{action.key}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default RolesPermissions;
