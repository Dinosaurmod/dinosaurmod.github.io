import {detectAccent} from '../lib/themes/accentPersistance';

const SET_ACCENT = 'scratch-gui/accent/SET_ACCENT';

const initialState = {
    accent: detectAccent()
};

const reducer = (state = initialState, action) => {
    switch (action.type) {
    case SET_ACCENT:
        return {...state, accent: action.accent};
    default:
        return state;
    }
};

const setAccent = accent => ({
    type: SET_ACCENT,
    accent
});

export {
    reducer as default,
    initialState as accentInitialState,
    setAccent
};