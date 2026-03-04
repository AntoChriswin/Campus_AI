import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getCanteenById } from '../api/canteen.api';
import { placeOrder } from '../api/order.api';
import { getActiveBudget } from '../api/budget.api';
import { MenuBrowser } from '../components/canteen/MenuBrowser';
import { OrderConfirmModal } from '../components/canteen/OrderConfirmModal';
import { OrderSuccessModal } from '../components/canteen/OrderSuccessModal';

interface CartItem {
    menuItemId: string;
    name: string;
    price: number;
    quantity: number;
}

interface OrderResult {
    orderTotal: number;
    budgetBefore: number | null;
    budgetAfter: number | null;
    amountDeducted: number;
}

export default function CanteenDetailPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [canteen, setCanteen] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [cart, setCart] = useState<CartItem[]>([]);
    const [showOrder, setShowOrder] = useState(false);
    const [orderLoading, setOrderLoading] = useState(false);
    const [currentBudget, setCurrentBudget] = useState<number | null>(null);
    const [orderResult, setOrderResult] = useState<OrderResult | null>(null);

    useEffect(() => {
        if (!id) return;
        setLoading(true);
        Promise.all([
            getCanteenById(id).then(res => setCanteen(res.data.data)),
            getActiveBudget().then(res => setCurrentBudget(res.data.data?.remainingAmount ?? null)).catch(() => null)
        ])
            .catch(() => navigate('/canteens'))
            .finally(() => setLoading(false));
    }, [id]);

    const addToCart = (item: any) => {
        setCart(prev => {
            const existing = prev.find(c => c.menuItemId === item.id);
            if (existing) {
                return prev.map(c => c.menuItemId === item.id ? { ...c, quantity: Math.min(c.quantity + 1, 10) } : c);
            }
            return [...prev, { menuItemId: item.id, name: item.name, price: item.price, quantity: 1 }];
        });
    };

    const handleConfirmOrder = async (data: any) => {
        setOrderLoading(true);
        try {
            const res = await placeOrder(data);
            const d = res.data.data;
            setCart([]);
            setShowOrder(false);
            setOrderResult({
                orderTotal: d.order.totalAmount,
                budgetBefore: d.budgetBefore,
                budgetAfter: d.budgetAfter,
                amountDeducted: d.amountDeducted
            });
            // Update local budget display
            if (d.budgetAfter !== null) {
                setCurrentBudget(d.budgetAfter);
            }
        } catch (err: any) {
            alert(err?.response?.data?.message || 'Failed to place order.');
        } finally {
            setOrderLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 flex items-center justify-center">
                <div className="animate-spin w-8 h-8 border-2 border-purple-400/30 border-t-purple-400 rounded-full" />
            </div>
        );
    }

    if (!canteen) return null;

    const cartTotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 px-4 py-6">
            <div className="max-w-2xl mx-auto space-y-5">
                <button onClick={() => navigate('/canteens')} className="text-xs text-purple-300 hover:text-purple-200 transition">
                    ← Back to canteens
                </button>

                <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6">
                    <h1 className="text-xl font-bold text-white/95">{canteen.name}</h1>
                    {canteen.description && <p className="text-sm text-white/40 mt-1">{canteen.description}</p>}
                    <div className="flex gap-4 mt-3 text-xs text-white/50">
                        <span>📍 {canteen.location}</span>
                        <span>🕒 {canteen.opensAt} – {canteen.closesAt}</span>
                        <span>🚶 {canteen.walkingTimeMin} min walk</span>
                    </div>
                </div>

                {/* Budget banner */}
                {currentBudget !== null && (
                    <div className="flex items-center justify-between px-4 py-2.5 bg-emerald-500/10 border border-emerald-400/20 rounded-xl">
                        <span className="text-xs text-emerald-300">💰 Your remaining budget</span>
                        <span className="text-sm font-bold text-emerald-400">₹{currentBudget.toFixed(0)}</span>
                    </div>
                )}

                <h2 className="text-sm font-semibold text-white/60 uppercase tracking-wider">Menu ({canteen.menuItems?.length || 0} items)</h2>
                <MenuBrowser items={canteen.menuItems || []} onOrder={addToCart} />

                {cart.length > 0 && (
                    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40">
                        <button
                            onClick={() => setShowOrder(true)}
                            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white text-sm font-semibold rounded-full shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 transition-all animate-bounce"
                        >
                            🛒 View Cart ({cart.length}) • ₹{cartTotal}
                            {currentBudget !== null && cartTotal > currentBudget && (
                                <span className="ml-2 text-red-300 text-xs">⚠️ Over budget</span>
                            )}
                        </button>
                    </div>
                )}

                {showOrder && (
                    <OrderConfirmModal
                        items={cart}
                        canteenId={canteen.id}
                        canteenName={canteen.name}
                        currentBudget={currentBudget}
                        onClose={() => setShowOrder(false)}
                        onConfirm={handleConfirmOrder}
                        loading={orderLoading}
                    />
                )}

                {orderResult && (
                    <OrderSuccessModal
                        orderTotal={orderResult.orderTotal}
                        budgetBefore={orderResult.budgetBefore}
                        budgetAfter={orderResult.budgetAfter}
                        amountDeducted={orderResult.amountDeducted}
                        onClose={() => setOrderResult(null)}
                    />
                )}
            </div>
        </div>
    );
}
