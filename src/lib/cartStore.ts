export interface CartItem{
    id: string;
    name: string;
    price: number;
    quantity: number;
    storeId: string;
    storeName: string;
}

export interface CartState{
    activeStoreId: string| null;
    activeStoreName: string| null;
    items: CartItem[];
}

const CART_KEY ="ondc_isolated_cart";

export const getCart = (): CartState =>{
    if(typeof window === "undefined") return {activeStoreId: null, activeStoreName: null, items: []} ;
    const saved = localStorage.getItem(CART_KEY);
    return saved ? JSON.parse(saved) : {activeStoreId: null, activeStoreName: null, items: []};
}

export const saveCart = (state: CartState) =>{
    localStorage.setItem(CART_KEY,JSON.stringify(state));
}

export const addToCart = (
    product: {id: string; name: string; price: number; storeId: string; storeName: string},
    quantity: number):{success:boolean; conflict?:boolean}=>{const cart = getCart();
    if(cart.activeStoreId && cart.activeStoreId !== product.storeId){
        return {success:false, conflict:true};
    }

    if(!cart.activeStoreId){
        cart.activeStoreId = product.storeId;
        cart.activeStoreName = product.storeName;
    }

    const existingItem =cart.items.find((item)=>item.id===product.id);
    if(existingItem){
        existingItem.quantity += quantity;
    }else{
        cart.items.push({
            ...product,
            quantity,
        });
    }
    saveCart(cart);
    return {success:true};
};

export const clearCart = () =>{
    saveCart({activeStoreId:null, activeStoreName:null, items:[]});
}