
import { useMemo } from "react";

import {
    usePreferences
} from "../context/PreferencesContext";

export function useAppTheme(createStyles) {
    const context = usePreferences();

    const {
        colors,
        isDark
    } = context;

    const styles = useMemo(
        () => {
            if (
                typeof createStyles !== "function"
            ) {
                return {};
            }

            return createStyles(
                colors,
                isDark
            );
        },
        [
            createStyles,
            colors,
            isDark
        ]
    );

    return {
        ...context,
        styles
    };
}

export default useAppTheme;
