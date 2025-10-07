import mongoose, {Document, Schema} from "mongoose";

export enum ShipStatus {
    ACCEPTES = 'accepted',
    ASSINGED = 'assigned',
    IN_PROGRESS = 'in_progress',
    DELIVERING = 'delivering',
    SUCCESS = 'success',
    FAILED = 'failed',
}

interface IShip extends Document {
    shippingTime: Date;
    address: String;
    phoneNumber: String;
    status: ShipStatus;
    orderId: Schema.Types.ObjectId;
    deliveryPerson?: Schema.Types.ObjectId;
    estimatedDeliveryTime?: Date;
}

const shipSchema = new Schema<IShip>({}
    
)