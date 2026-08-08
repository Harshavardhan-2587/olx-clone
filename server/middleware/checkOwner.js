import Listing from "../models/Listing.js";

const checkOwner = async (req,res,next) => {

    try {
        const listing = await Listing.findById(req.params.id);

        if(!listing) {
            return res.status(404).json({message: 'Listing Not Found'});
        }

        if(listing.seller.toString() !== req.user.id) {
            return res.status(403).json({message: 'Not authorized to modify this lisitng'});
        }

        req.listing = listing;

        next();

    } catch(err) {
        console.error('checkOwner Error', err);

        if(err.name === 'CastError') {
            return res.status(400).json({
                message : 'Invalid listing ID'
            });
        }

        return res.status(500).json({
            message: 'Server Error'
        })
    }
};

export default checkOwner;