import { createElement, type ComponentClass } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { initializeCSPTemplate } from '@syncfusion/ej2-base';
import { BarSeries, Category, DataLabel, Tooltip } from '@syncfusion/ej2-charts';
import { AIAssistViewComponent } from '@syncfusion/ej2-react-interactive-chat';
import type { AIAssistView, AIAssistViewModel } from '@syncfusion/ej2-interactive-chat';
import { ButtonComponent } from '@syncfusion/ej2-react-buttons';
import type { Button, ButtonModel } from '@syncfusion/ej2-buttons';
import { ChipListComponent } from '@syncfusion/ej2-react-buttons';
import type { ChipList, ChipListModel } from '@syncfusion/ej2-buttons';
import { DropDownListComponent } from '@syncfusion/ej2-react-dropdowns';
import type { DropDownList, DropDownListModel } from '@syncfusion/ej2-dropdowns';
import { NumericTextBoxComponent } from '@syncfusion/ej2-react-inputs';
import type { NumericTextBox, NumericTextBoxModel } from '@syncfusion/ej2-inputs';
import { TextBoxComponent } from '@syncfusion/ej2-react-inputs';
import type { TextBox, TextBoxModel } from '@syncfusion/ej2-inputs';
import { DialogComponent } from '@syncfusion/ej2-react-popups';
import type { Dialog, DialogModel } from '@syncfusion/ej2-popups';
import { ChartComponent } from '@syncfusion/ej2-react-charts';
import type { Chart, ChartModel } from '@syncfusion/ej2-charts';
import { QRCodeGeneratorComponent } from '@syncfusion/ej2-react-barcode-generator';
import type { QRCodeGenerator, QRCodeGeneratorModel } from '@syncfusion/ej2-barcode-generator';


interface Control { element: HTMLElement; destroy(): void }

function controlHost(placeholder: HTMLElement): HTMLElement {
  const host = document.createElement('span');
  host.style.display = 'contents';
  placeholder.replaceWith(host);
  return host;
}

function attributes(placeholder: HTMLElement): Record<string, string> {
  return Object.fromEntries([...placeholder.attributes].map(({ name, value }) => [
    name === 'class' ? 'className' : name, value
  ]));
}

function renderControl<T extends Control>(wrapper: unknown, host: HTMLElement, props: object) {
  const root = createRoot(host);
  let instance: T | undefined;
  const ref = (view: object | null): void => { instance = (view as T | null) ?? undefined; };
  flushSync(() => root.render(createElement(wrapper as ComponentClass<object>, { ...props, ref })));
  if (!instance) throw new Error('Syncfusion control was not mounted.');
  return { instance: instance as T, destroy: () => root.unmount() };
}

function mount<T extends Control>(wrapper: unknown, placeholder: HTMLElement, options: object) {
  const host = controlHost(placeholder);
  const control = renderControl<T>(wrapper, host, { ...attributes(placeholder), ...options });
  return { instance: control.instance, ready: Promise.resolve(), destroy: () => { control.destroy(); host.remove(); } };
}

export function mountAssistView(element: HTMLElement, options: AIAssistViewModel) {
  // These callbacks return nodes for AssistView's sanitized template pipeline.
  const uiTemplates = Object.fromEntries(Object.entries(options.uiTemplates ?? {}).map(([name, template]) => [
    name, typeof template === 'function' ? initializeCSPTemplate(function (data: unknown) {
      return (template as (input: unknown) => unknown)(data);
    }) : template
  ]));
  options = { ...options, uiTemplates };
  return renderControl<AIAssistView>(AIAssistViewComponent, element, { ...options, className: 'sample-chat' });
}

export function mountButton(element: HTMLElement, options: ButtonModel) {
  return mount<Button>(ButtonComponent, element, options);
}

export function mountChips(element: HTMLElement, options: ChipListModel) {
  return mount<ChipList>(ChipListComponent, element, options);
}

export function mountDropdown(element: HTMLElement, options: DropDownListModel) {
  return mount<DropDownList>(DropDownListComponent, element, options);
}

export function mountNumeric(element: HTMLElement, options: NumericTextBoxModel) {
  return mount<NumericTextBox>(NumericTextBoxComponent, element, options);
}

export function mountText(element: HTMLElement, options: TextBoxModel) {
  return mount<TextBox>(TextBoxComponent, element, options);
}

export function mountDialog(element: HTMLElement, options: DialogModel) {
  return mount<Dialog>(DialogComponent, element, options);
}

ChartComponent.Inject(BarSeries, Category, DataLabel, Tooltip);

export function mountChart(element: HTMLElement, options: ChartModel) {
  return renderControl<Chart>(ChartComponent, element, options);
}

export function mountQr(element: HTMLElement, options: QRCodeGeneratorModel) {
  return renderControl<QRCodeGenerator>(QRCodeGeneratorComponent, element, options);
}
