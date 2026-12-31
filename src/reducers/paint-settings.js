const GUIDE_BLUE = '#009dec';
const GUIDE_GREY = '#aaaaaa';

const roundedRectSeparateKey = 'dm:paint:roundedRectSeparate';
const selectionBoxColorKey = 'dm:paint:selectionBoxColor';
const boundingBoxColorKey = 'dm:paint:boundingBoxColor';

const SET_ROUNDED_RECT_SEPARATE = 'scratch-gui/paintSettings/SET_ROUNDED_RECT_SEPARATE';
const SET_SELECTION_BOX_COLOR = 'scratch-gui/paintSettings/SET_SELECTION_BOX_COLOR';
const SET_BOUNDING_BOX_COLOR = 'scratch-gui/paintSettings/SET_BOUNDING_BOX_COLOR';

const initialState = {
    roundedRectSeparate: localStorage?.getItem(roundedRectSeparateKey) ?? false,
    selectionBoxColor: localStorage?.getItem(selectionBoxColorKey) ?? GUIDE_GREY,
    boundingBoxColor: localStorage?.getItem(boundingBoxColorKey) ?? GUIDE_BLUE
};

const reducer = (state = initialState, action) => {
    switch (action.type) {
    case SET_ROUNDED_RECT_SEPARATE:
        const value = isNaN(action.roundedRectSeparate) ? false : action.roundedRectSeparate;
        return {...state, roundedRectSeparate: action.roundedRectSeparate};
    case SET_SELECTION_BOX_COLOR:
        const value = isNaN(action.selectionBoxColor) ? false : action.selectionBoxColor;
        return {...state, selectionBoxColor: value};
    case SET_BOUNDING_BOX_COLOR:
        const value = isNaN(action.boundingBoxColor) ? false : action.boundingBoxColor;
        return {...state, boundingBoxColor: value};
    default:
        return state;
    }
};

const setRoundedRectSeparate = value => ({
    type: SET_ROUNDED_RECT_SEPARATE,
    value
});

const setSelectionBoxColor = value => ({
    type: SET_SELECTION_BOX_COLOR,
    value
});

const setBoundingBoxColor = value => ({
    type: SET_BOUNDING_BOX_COLOR,
    value
});

export {
    reducer as default,
    initialState as paintSettingsInitialState,
    setRoundedRectSeparate,
    setSelectionBoxColor,
    setBoundingBoxColor
};