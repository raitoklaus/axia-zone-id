(() => {
	const bootStudio = () => {
		const cms = window.CMS;
		if (!cms) {
			return false;
		}

		if (window.AxiaStudioProse) {
			window.AxiaStudioProse.registerStudioEditorComponents(cms);
			window.AxiaStudioProse.loadPreviewContext();
		}

		if (window.AxiaStudioPreview) {
			window.AxiaStudioPreview.registerAllPreviewTemplates(cms);
		}

		if (window.AxiaStudioTools) {
			window.AxiaStudioTools.initStudioProductivitySuite();
		}

		cms.init();
		return true;
	};

	if (!bootStudio()) {
		window.addEventListener("DOMContentLoaded", bootStudio, { once: true });
	}
})();
