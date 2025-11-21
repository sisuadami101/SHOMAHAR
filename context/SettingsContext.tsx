
import React, { createContext, useState, ReactNode } from 'react';

export interface PaymentMethod {
    name: 'Bkash' | 'Nagad' | 'Rocket';
    accountNumber: string;
    accountType: 'Personal' | 'Merchant';
    enabled: boolean;
}

interface SettingsContextType {
    paymentMethods: PaymentMethod[];
    updatePaymentMethod: (name: PaymentMethod['name'], newDetails: Partial<Omit<PaymentMethod, 'name'>>) => void;
}

const initialPaymentMethods: PaymentMethod[] = [
    { name: 'Bkash', accountNumber: '01700000000', accountType: 'Merchant', enabled: true },
    { name: 'Nagad', accountNumber: '01800000000', accountType: 'Merchant', enabled: true },
    { name: 'Rocket', accountNumber: '01900000000', accountType: 'Personal', enabled: false },
];

export const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>(initialPaymentMethods);

    const updatePaymentMethod = (name: PaymentMethod['name'], newDetails: Partial<Omit<PaymentMethod, 'name'>>) => {
        setPaymentMethods(prev => 
            prev.map(method => 
                method.name === name ? { ...method, ...newDetails } : method
            )
        );
    };
    
    return (
        <SettingsContext.Provider value={{ paymentMethods, updatePaymentMethod }}>
            {children}
        </SettingsContext.Provider>
    );
};
