const GUIDE_BLUE = '#009dec';
const GUIDE_GREY = '#aaaaaa';

const roundedRectSeparateKey = 'dm:paint:roundedRectSeparate';
const selectionBoxColorKey = 'dm:paint:selectionBoxColor';
const boundingBoxColorKey = 'dm:paint:boundingBoxColor';

const SET_ON_UPDATE_IMAGE = 'scratch-gui/paintSettings/SET_ON_UPDATE_IMAGE';
const SET_ROUNDED_RECT_SEPARATE = 'scratch-gui/paintSettings/SET_ROUNDED_RECT_SEPARATE';
const SET_SELECTION_BOX_COLOR = 'scratch-gui/paintSettings/SET_SELECTION_BOX_COLOR';
const SET_BOUNDING_BOX_COLOR = 'scratch-gui/paintSettings/SET_BOUNDING_BOX_COLOR';

const initialState = {
    onUpdateImage: () => {},
    roundedRectSeparate: localStorage?.getItem(roundedRectSeparateKey) === "true" ? true : false,
    selectionBoxColor: localStorage?.getItem(selectionBoxColorKey) ?? GUIDE_GREY,
    boundingBoxColor: localStorage?.getItem(boundingBoxColorKey) ?? GUIDE_BLUE
};

const reducer = (state = initialState, action) => {
    switch (action.type) {
    case SET_ON_UPDATE_IMAGE: {
        if (typeof action.onUpdateImage === 'undefined') {
            return state;
        }
        return {...state, onUpdateImage: action.onUpdateImage};
    }
    case SET_ROUNDED_RECT_SEPARATE: {
        const rrs = action.roundedRectSeparate == null ? false : action.roundedRectSeparate;
        return {...state, roundedRectSeparate: rrs};
    }
    case SET_SELECTION_BOX_COLOR: {
        const sbc = action.selectionBoxColor == null ? GUIDE_GREY : action.selectionBoxColor;
        return {...state, selectionBoxColor: sbc};
    }
    case SET_BOUNDING_BOX_COLOR: {
        const bbc = action.boundingBoxColor == null ? GUIDE_BLUE : action.boundingBoxColor;
        return {...state, boundingBoxColor: bbc};
    }
    default:
        return state;
    }
};

const _setOnUpdateImage = value => ({
    type: SET_ON_UPDATE_IMAGE,
    onUpdateImage: value
});

const setRoundedRectSeparate = value => ({
    type: SET_ROUNDED_RECT_SEPARATE,
    roundedRectSeparate: value
});

const setSelectionBoxColor = value => ({
    type: SET_SELECTION_BOX_COLOR,
    selectionBoxColor: value
});

const setBoundingBoxColor = value => ({
    type: SET_BOUNDING_BOX_COLOR,
    boundingBoxColor: value
});

export {
    reducer as default,
    initialState as paintSettingsInitialState,
    _setOnUpdateImage,
    setRoundedRectSeparate,
    setSelectionBoxColor,
    setBoundingBoxColor
};