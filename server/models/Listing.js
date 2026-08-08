import mongoose from "mongoose";

const CATEGORIES = [
    'Electronics',
    'Vehicles',
    'Furniture',
    'Fashion',
    'Books',
    'Property',
    'Mobiles',
    'Others'
];


const CONDITIONS = ['New', 'Used'];


const listingSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Title is required'],
        trim: true,
        maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
        type: String,
        required: [true, 'Description is required'],
        trim: true,
        maxlength: [20000, 'Product description cannot exceed 2000 characters'],
    },
    price : {
        type : Number,
        required: [true, 'Price is required'],
        min: [0, 'Price cannot be negative'],
    },
    category : {
        type : String,
        required : [true, 'Category is required'],
        enum : {
            values : CATEGORIES,
            message : '{VALUE} is not a valid category',
        },
    },
    condition : {
        type: String,
        required : [true, 'Condition is required'],
        enum : {
            values: CONDITIONS,
            message: '{VALUE} is not a valid condition',
        },
    },
    location : {
        type : String,
        required : [true, 'Location is required'],
        trim: true,
    },
    images : {
        type : [
            {
                url: {type: String, required: true},
                public_id: {type: String, required: true},
            },
        ],
        validate : {
            validator : (arr) => arr.length > 0 && arr.length <= 5,
            message: 'A listing must have between 1 and 5 images',
        },
    },
    seller : {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    isSold : {
        type: Boolean,
        default: false,
    },
},
 {timestamps: true}
);

listingSchema.index({category: 1, isSold: 1, createdAt: -1});

export default mongoose.model('Listing', listingSchema);


