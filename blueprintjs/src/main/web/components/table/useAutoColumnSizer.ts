import * as React from 'react';

import type { ColumnDefBase } from './columnHelpers';
import type { Table } from './reactTableBase';
import { TableTheme } from './theme';

export const CELL_PADDING = 20;
export const CELL_BORDER = 1;
const AUTO_MIN_SIZE = 150;

export function useAutoColumnSizer(
    ref: HTMLDivElement | null,
    table: Table<unknown>,
    theme: TableTheme | undefined
): { recalculate: () => void } {
    const visibleColumns = table.getVisibleFlatColumns();
    const setColumnSizing = table.setColumnSizing;

    const recalculate = React.useCallback(() => {
        // Read here: the resize handler runs this a frame later, when a size may have changed.
        const visibleFlatColumns = table.getVisibleFlatColumns();
        const availableWidth =
            (ref?.clientWidth ?? 0) -
            visibleFlatColumns.length * CELL_PADDING - // cell padding
            (visibleFlatColumns.length - CELL_BORDER) - // cell border
            (theme === TableTheme.Segment ? 40 : 0); // theme padding

        if (availableWidth > 0) {
            const { autoColumns, totalFixedSize } = visibleFlatColumns.reduce<{
                autoColumns: Array<{ id: string; minSize: number }>;
                totalFixedSize: number;
            }>(
                (result, column) => {
                    if (column.columnDef.size === -1) {
                        const definition = column.columnDef as ColumnDefBase<unknown, unknown>;
                        return {
                            ...result,
                            autoColumns: [
                                ...result.autoColumns,
                                {
                                    id: column.id,
                                    minSize: definition.autoMinSize ?? AUTO_MIN_SIZE
                                }
                            ]
                        };
                    } else {
                        return {
                            ...result,
                            totalFixedSize: result.totalFixedSize + (column.columnDef.size ?? 0)
                        };
                    }
                },
                {
                    autoColumns: [],
                    totalFixedSize: 0
                }
            );

            if (autoColumns.length > 0) {
                const remainingWidthPerColumn =
                    (availableWidth - totalFixedSize) / autoColumns.length;
                const sizing = autoColumns.reduce(
                    (sizeByColumn, column) => ({
                        ...sizeByColumn,
                        [column.id]: Math.max(remainingWidthPerColumn, column.minSize)
                    }),
                    {}
                );
                setColumnSizing((previousSizing) => ({ ...previousSizing, ...sizing }));
            }
        }
    }, [table, setColumnSizing, theme, ref]);

    React.useEffect(() => {
        recalculate();
    }, [recalculate, visibleColumns, ref?.clientWidth]);

    return { recalculate };
}
