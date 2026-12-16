import { useI18n } from "vue-i18n";
import type { FlexibleDate } from "@/models/Common";
import { localiseDate } from "@/utils/DateUtil";

// Goes through localiseDate, so dates read like involvements on the researcher page (01.03.2019.).
const formatDate = (date?: FlexibleDate) => {
    if (!date?.year) {
        return "";
    }

    const parts = [String(date.year), date.month, date.day]
        .filter(part => part !== undefined && part !== null)
        .map(part => String(part).padStart(2, "0"));
    return localiseDate(parts.join("-"));
};

export const useFlexibleInterval = () => {
    const i18n = useI18n();

    // Same wording as the involvements on the researcher page.
    const formatInterval = (dateFrom?: FlexibleDate, dateTo?: FlexibleDate) => {
        const from = formatDate(dateFrom);
        const to = formatDate(dateTo);
        if (from) {
            return `${from} - ${to || i18n.t("presentLabel")}`;
        }

        return to ? `${i18n.t("unknownDateMessage")} - ${to}` : i18n.t("currentLabel");
    };

    return { formatInterval };
};
