void automation.create_COE_UCIC_from_Applicants(Int loan_id,Int app_id,String app_no)
{
// Overall catch
dmp = Map();
dmp.put("From","Deluge Function");
dmp.put("Function Name","create_COE_UCIC_from_Applicants");
dmp.put("Name","create_COE_UCIC_from_Applicants");
try 
{
	cur_loan = zoho.crm.getRecordById("Accounts",loan_id);
	sales_stages = {"QDE","DDE"};
	try 
	{
		rec = {"Applicant":{"id":app_id},"Loan_Applicantion":{"id":loan_id},"UniqueId":loan_id + "-" + app_id,"Name":app_no,"Owner":{"id":cur_loan.get("Owner").get("id")}};
		// rec = {"Applicant":{"id":app_id},"Loan_Applicantion":{"id":loan_id},"UniqueId":loan_id + "-" + app_id,"Name":app_no,"Layout":{"name":"Standard","id":"419602000011572001"},"Wizard":"419602000011646541","Owner":{"id":cur_loan.get("Owner").get("id")}};
		// rec = {"Applicant":{"id":app_id},"Loan_Applicantion":{"id":loan_id},"Name":app_no,"Layout":{"name":"Standard","id":"419602000011572001"}};
		info zoho.crm.createRecord("COE_UCIC",rec);
	}
	catch (e)
	{
		info "ucic catch:" + e;
		emp = Map();
		emp.put("details",dmp);
		emp.put("error_message",e.toString());
		emp.put("action_performed","create_COE_UCIC_from_Applicants > COE UCIC catch");
		info emp;
		info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
	}
	// cur_loan = zoho.crm.getRecordById("Accounts",loan_id);
	cur_app = zoho.crm.getRecordById("Contacts",app_id);
	// BL-primary or BLfinancial co-app - financial analysis
	try 
	{
		if(cur_app.get("Loan_Type").equalsIgnoreCase("Business Loan") && cur_app.get("Applicants_Type").equalsIgnoreCase("Applicant") || cur_app.get("Loan_Type").equalsIgnoreCase("Business Loan") && cur_app.get("Co_Applicant_background").containsIgnoreCase("Financial") && !cur_app.get("Co_Applicant_background").containsIgnoreCase("Non Financial"))
		{
			if(!ifnull(cur_loan.get("Product_Program"),"").equalsIgnoreCase("VF Repayment Surrogate"))
			{
				info "in FSA";
				Owner = {"id":"564272000000285001"};
				if(!sales_stages.contains(cur_loan.get("Application_Stage")))
				{
					Owner = {"id":cur_loan.get("Owner").get("id")};
				}
				rec = {"Applicant":{"id":app_id},"Loan_Application":{"id":loan_id},"Unique_Id":loan_id + "-" + app_id,"Name":app_no,"Owner":Owner,"Layout":{"name":"Standard","id":"564272000014278995"},"Wizard":"564272000014278996"};
				info zoho.crm.createRecord("Financial_Analysis",rec,{"trigger":{"workflow"}});
			}
			try 
			{
				if(cur_app.get("Applicants_Type").equalsIgnoreCase("Co-applicant") && !isNull(cur_app.get("Co_Applicant_Constitution_Type")) && cur_app.get("Co_Applicant_Constitution_Type") != "Sole Proprietor")
				{
					cibil_map = Map();
					cibil_map.put("Name",app_no);
					cibil_map.put("Loan_Application",{"id":loan_id});
					cibil_map.put("Applicant",{"id":app_id});
					cibil_map.put("PAN Number",cur_app.get("Co_App_PAN_No"));
					cibil_map.put("Applicant_Name",cur_app.get("Co_Applicant_Name"));
					cibil_map.put("Applicant_Type","Co-applicant");
					info "create fin co-app cibil:" + zoho.crm.createRecord("CIBIL_Details",cibil_map);
				}
			}
			catch (e)
			{
				info "catch in cibil fin co-app:" + e;
				emp = Map();
				emp.put("details",dmp);
				emp.put("error_message",e.toString());
				emp.put("action_performed","create_COE_UCIC_from_Applicants > Co-app FI cibil");
				info emp;
				info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
			}
		}
		// rec = {"Applicant":{"id":app_id},"Loan_Applicantion":{"id":loan_id},"UniqueId":loan_id + "-" + app_id,"Name":app_no,"Layout":{"name":"Standard","id":"419602000011572001"},"Wizard":"419602000011646541","Owner":{"id":cur_loan.get("Owner").get("id")}};
		// rec = {"Applicant":{"id":app_id},"Loan_Applicantion":{"id":loan_id},"Name":app_no,"Layout":{"name":"Standard","id":"419602000011572001"}};
	}
	catch (e)
	{
		info "catch fsa:" + e;
		emp = Map();
		emp.put("details",dmp);
		emp.put("error_message",e.toString());
		emp.put("action_performed","create_COE_UCIC_from_Applicants > Co-app FI cibil");
		info emp;
		info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
	}
}
catch (err)
{
	emp = Map();
	emp.put("details",dmp);
	emp.put("error_message",err.toString());
	emp.put("action_performed","create_COE_UCIC_from_Applicants > Overall catch");
	info emp;
	info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
}
}
